import React, { useCallback, useMemo, useRef, useEffect} from "react";
// useEffect to run setHighlightColor inside a client that always mounts on startup
import { getHighlightColor, setHighlightColor } from "@/utils/highlightColor";
import { getShowBattery, setShowBattery } from "@/utils/batteryIcon";
import { getShellColor, setShellColor } from "@/utils/shellColor";
import { getButtonColor, setButtonColor } from "@/utils/buttonColor";
import { getWheelColor, setWheelColor } from "@/utils/wheelColor";

import styled, { css } from "styled-components";

import FastForwardIcon from "./icons/FastForwardIcon";
import MenuIcon from "./icons/MenuIcon";
import PlayPauseIcon from "./icons/PlayPauseIcon";
import RewindIcon from "./icons/RewindIcon";
import { motion, PanInfo } from "motion/react";
import {
  checkIsPointWithinElement,
  getAngleBetweenPoints,
  getCircularBoundingInfo,
  getScrollDirection,
} from "./helpers";
import { DeviceThemeName, getTheme } from "@/utils/themes";
import { useEventListener, useSettings } from "@/hooks";
import {
  dispatchBackClickEvent,
  dispatchCenterClickEvent,
  dispatchCenterLongClickEvent,
  dispatchForwardClickEvent,
  dispatchKeyboardEvent,
  dispatchMenuClickEvent,
  dispatchMenuLongPressEvent,
  dispatchPlayPauseClickEvent,
  dispatchScrollEvent,
} from "@/utils/events";
import { useLongPressHandler } from "@/hooks/navigation/useLongPressHandler";
import { Screen } from "@/utils/constants";
import {
  ANGLE_OFFSET_THRESHOLD,
  PAN_THRESHOLD,
  TOUCH_ANGLE_OFFSET_THRESHOLD,
  TOUCH_PAN_THRESHOLD,
  VELOCITY_TIMEOUT_MS,
} from "./constants";
import { ScrollDirection } from "./sharedTypes";
import { getWheelSize, setWheelSize } from "@/utils/wheelSize";

type RootContainerProps = {
  $deviceTheme: DeviceThemeName;
  size?: number;
};

const RootContainer = styled(motion.div)<RootContainerProps>`
  display: grid;
  position: relative;
  border-radius: 50%;
  touch-action: none;

  /* Prevent text selection and context menus on touch devices */
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;

  transform: scale(var(--wheel-scale, 1));
  transform-origin: center;

  ${({ size = 220, $deviceTheme }) => css`
    width: ${size}px;
    height: ${size}px;
    background-color: ${getTheme($deviceTheme).clickwheel.background};
    :root[data-wheel-color] & {
      background: var(--wheel-bg);
      border-color: var(--wheel-outline);
    }
    border: 1px solid ${getTheme($deviceTheme).clickwheel.centerButton.outline};

    ${Screen.XS.MediaQuery} {
      width: ${size * 0.8}px;
      height: ${size * 0.8}px;
    }
  `}
`;

const ButtonContainer = styled.div<{
  $placement: string;
}>`
  position: absolute;
  place-self: ${(props) => props.$placement};
  padding: 12px;

  /* Prevent text selection and touch callouts on long press */
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
`;

type CenterButtonProps = {
  $deviceTheme: DeviceThemeName;
  size: number;
};

const CenterButton = styled.div<CenterButtonProps>`
  user-select: none;
  border-radius: 50%;

  ${({ $deviceTheme, size }) => css`
    width: ${size}px;
    height: ${size}px;
    border: 1px solid ${getTheme($deviceTheme).clickwheel.centerButton.outline};
    :root[data-wheel-color] & {
      border-color: var(--wheel-outline);
    }
    background: ${getTheme($deviceTheme).clickwheel.centerButton.background};
    :root[data-center-button]:not([data-center-button="shell"]) &,
    :root[data-center-button="shell"][data-shell-color] & {
      background: linear-gradient(
        180deg,
        var(--center-bottom, var(--shell-bottom)) 0%,
        var(--center-top, var(--shell-top)) 100%
      );
      box-shadow: inset 0 1px 4px rgba(0, 0, 0, 0.25);
    }
    box-shadow: ${getTheme($deviceTheme).clickwheel.centerButton.boxShadow} 0px
      1em 3em inset;
  `}

  &:active {
    opacity: 0.8;
  }
`;

// Extract constant for center button size
const CENTER_BUTTON_SIZE = 90;

/**
 * The ClickWheel component is a circular input that allows the user to interact with the iPod.
 * It contains four buttons: Menu, Rewind, Fast Forward, and Play/Pause.
 *
 * This component dispatches events based on the user's interactions with the ClickWheel
 * which can be listened to by other components.
 */
export const ClickWheel = () => {
  const { deviceTheme, colorScheme } = useSettings();

  // useEffect(s) to run set methods inside some client that always mounts on startup
  useEffect(() => {
    setHighlightColor(getHighlightColor());
    setShowBattery(getShowBattery());
    setWheelSize(getWheelSize());
    setShellColor(getShellColor());
    setButtonColor(getButtonColor());
    setWheelColor(getWheelColor());
  }, []);

  useEffect(() => {
	document.documentElement.dataset.colorScheme = colorScheme;
  }, [colorScheme]);
  // end useEffect(s)

  const iconColor = `var(--wheel-icon, ${getTheme(deviceTheme).clickwheel.button})`;

  const rootContainerRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLDivElement>(null);
  const rewindButtonRef = useRef<HTMLDivElement>(null);
  const fastForwardButtonRef = useRef<HTMLDivElement>(null);
  const playPauseButtonRef = useRef<HTMLDivElement>(null);

  const hasScrolledRef = useRef(false);
  const startPointRef = useRef({ x: 0, y: 0 });
  const isTouchRef = useRef(false);

  const lastScrollTimeRef = useRef(0);
  const velocityRef = useRef(0);
  const lastDirectionRef = useRef<ScrollDirection | null>(null);

  const handleWheelPress = useCallback((point: { x: number; y: number }) => {
    // Menu button is handled by its own pointer event handlers (long press support)
    // so we exclude it from the pan gesture system
    if (checkIsPointWithinElement(point, rewindButtonRef.current)) {
      dispatchBackClickEvent();
    } else if (checkIsPointWithinElement(point, fastForwardButtonRef.current)) {
      dispatchForwardClickEvent();
    } else if (checkIsPointWithinElement(point, playPauseButtonRef.current)) {
      dispatchPlayPauseClickEvent();
    }
  }, []);

  const handlePan = useCallback((_: PointerEvent, info: PanInfo) => {
    if (!rootContainerRef.current) {
      return;
    }

    const { centerPoint } = getCircularBoundingInfo(
      rootContainerRef.current.getBoundingClientRect()
    );
    const startPoint = startPointRef.current;
    const currentPoint = info.point;

    const startAngleDeg = getAngleBetweenPoints(startPoint, centerPoint);
    const currentAngleDeg = getAngleBetweenPoints(currentPoint, centerPoint);
    const angleDelta = currentAngleDeg - startAngleDeg;
    const threshold = isTouchRef.current
      ? TOUCH_ANGLE_OFFSET_THRESHOLD
      : ANGLE_OFFSET_THRESHOLD;
    const direction = getScrollDirection(angleDelta, threshold);
    const hasScrolled = Math.abs(angleDelta) > threshold;

    if (hasScrolled) {
      hasScrolledRef.current = true;
      startPointRef.current = currentPoint;

      const now = performance.now();
      const timeSinceLastTick = now - lastScrollTimeRef.current;
      const directionChanged = direction !== lastDirectionRef.current;

      if (
        directionChanged ||
        lastScrollTimeRef.current === 0 ||
        timeSinceLastTick > VELOCITY_TIMEOUT_MS
      ) {
        velocityRef.current = 0;
      } else {
        const rawVelocity = 1000 / timeSinceLastTick;
        velocityRef.current =
          (15 * velocityRef.current + rawVelocity) / 16;
      }

      lastScrollTimeRef.current = now;
      lastDirectionRef.current = direction;

      dispatchScrollEvent(direction, velocityRef.current);
    }
  }, []);

  const handlePanEnd = useCallback(
    (event: PointerEvent, info: PanInfo) => {
      const deltaX = info.offset.x;
      const deltaY = info.offset.y;
      const distance = Math.sqrt(deltaX ** 2 + deltaY ** 2);

      const panThreshold = isTouchRef.current
        ? TOUCH_PAN_THRESHOLD
        : PAN_THRESHOLD;
      const isPressEvent = !hasScrolledRef.current && distance < panThreshold;

      if (isPressEvent) {
        handleWheelPress({
          x: event.clientX,
          y: event.clientY,
        });
      }

      velocityRef.current = 0;
      lastScrollTimeRef.current = 0;
      lastDirectionRef.current = null;

      setTimeout(() => {
        hasScrolledRef.current = false;
      }, 50);
    },
    [handleWheelPress]
  );

  const handlePanStart = useCallback((event: PointerEvent) => {
    isTouchRef.current = event.pointerType === "touch";
    startPointRef.current = {
      x: event.clientX,
      y: event.clientY,
    };
  }, []);

  const handlePress = useCallback(
    (event: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
      // If the user just scrolled, ignore the click event that might follow
      if (hasScrolledRef.current) {
        return;
      }

      handleWheelPress({
        x: event.clientX,
        y: event.clientY,
      });
    },
    [handleWheelPress]
  );

  const handleKeyPress = useCallback(
    (event: KeyboardEvent) => dispatchKeyboardEvent(event.key),
    []
  );

  const handleCenterButtonPress = useCallback(() => {
    // If the user scrolled during a pan gesture, don't trigger a press event
    if (hasScrolledRef.current) {
      return;
    }

    dispatchCenterClickEvent();
  }, []);

  const handleCenterButtonLongPress = useCallback(() => {
    dispatchCenterLongClickEvent();
  }, []);

  const handleMenuButtonPress = useCallback(() => {
    // If the user scrolled during a pan gesture, don't trigger a press event
    if (hasScrolledRef.current) {
      return;
    }

    dispatchMenuClickEvent();
  }, []);

  const handleMenuButtonLongPress = useCallback(() => {
    // If the user scrolled, don't trigger the long press event
    if (hasScrolledRef.current) {
      return;
    }

    dispatchMenuLongPressEvent();
  }, []);

  useEventListener("keydown", handleKeyPress);

  const longPressHandlerProps = useLongPressHandler({
    onPress: handleCenterButtonPress,
    onLongPress: handleCenterButtonLongPress,
  });

  const menuLongPressHandlerProps = useLongPressHandler({
    onPress: handleMenuButtonPress,
    onLongPress: handleMenuButtonLongPress,
  });

  return (
    <RootContainer
      $deviceTheme={deviceTheme}
      onClick={handlePress}
      onPanStart={handlePanStart}
      onPan={handlePan}
      onPanEnd={handlePanEnd}
      ref={rootContainerRef}
    >
      <ButtonContainer
        ref={menuButtonRef}
        $placement="start center"
        {...menuLongPressHandlerProps}
      >
        <MenuIcon color={iconColor} />
      </ButtonContainer>
      <ButtonContainer ref={rewindButtonRef} $placement="center start">
        <RewindIcon color={iconColor} />
      </ButtonContainer>
      <ButtonContainer $placement="center">
        <CenterButton
          size={CENTER_BUTTON_SIZE}
          $deviceTheme={deviceTheme}
          {...longPressHandlerProps}
        />
      </ButtonContainer>
      <ButtonContainer ref={fastForwardButtonRef} $placement="center end">
        <FastForwardIcon color={iconColor} />
      </ButtonContainer>
      <ButtonContainer ref={playPauseButtonRef} $placement="end center">
        <PlayPauseIcon color={iconColor} />
      </ButtonContainer>
    </RootContainer>
  );
};
