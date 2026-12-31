import { useEffect, useMemo, useState } from "react";
// useState to watch localStorage to trigger re-render when Setting toggled
// useEffect to live update MENU text

import { defineView } from "@/components/views/defineView";
import { SelectableList, SelectableListOption } from "@/components";
import SelectableListView from "@/components/SelectableListView";
import { SplitScreenPreview } from "@/components/previews";
import { useKeyboardInput, useSettings } from "@/hooks";
import { getShowBattery, setShowBattery } from "@/utils/batteryIcon";
import {
  ColorScheme,
  getColorSchemeDisplayName,
} from "@/utils/colorScheme";
import {
  WheelSize,
  getWheelSize,
  setWheelSize,
} from "@/utils/wheelSize";
import { MENU_LABEL_CHANGE_EVENT, setMenuLabel } from "@/utils/menuLabel";

const WHEEL_SIZES: readonly WheelSize[] = ["small", "default", "large"];

const getWheelSizeLabel = (size: WheelSize) =>
  size.charAt(0).toUpperCase() + size.slice(1);

const COLOR_SCHEMES: readonly ColorScheme[] = ["default", "dark"];

const formatCurrentLabel = (label: string, isCurrent: boolean) =>
  isCurrent ? `${label} (Current)` : label;

const _VisualsView = () => {
  const { colorScheme, setColorScheme } = useSettings();

  const [showBattery, setShowBatteryState] = useState<boolean>(() => {
    const initial = getShowBattery();
    setShowBattery(initial);
    return initial;
  });

  const {
    value: menuLabelInput,
    showKeyboard: showMenuLabelKeyboard,
  } = useKeyboardInput({
    onEnterPress: () => {
      setMenuLabel(menuLabelInput);
    },
  });

  useEffect(() => {
    if (!menuLabelInput) return;
    window.dispatchEvent(
      new CustomEvent(MENU_LABEL_CHANGE_EVENT, { detail: menuLabelInput })
    );
  }, [menuLabelInput]);

  const colorSchemeOptions: SelectableListOption[] = useMemo(
    () =>
      COLOR_SCHEMES.map((mode) => ({
        type: "action",
        isSelected: colorScheme === mode,
        label: formatCurrentLabel(
          getColorSchemeDisplayName(mode),
          colorScheme === mode
        ),
        onSelect: () => {
          setColorScheme(mode);
        },
      })),
    [colorScheme, setColorScheme]
  );

  const batteryOptions: SelectableListOption[] = useMemo(
    () => [
      {
        type: "action",
        isSelected: showBattery,
        label: formatCurrentLabel("On", showBattery),
        onSelect: () => {
          setShowBattery(true);
          setShowBatteryState(true);
        },
      },
      {
        type: "action",
        isSelected: !showBattery,
        label: formatCurrentLabel("Off", !showBattery),
        onSelect: () => {
          setShowBattery(false);
          setShowBatteryState(false);
        },
      },
    ],
    [showBattery]
  );

  const [wheelSize, setWheelSizeState] = useState<WheelSize>(() => {
    const initial = getWheelSize();
    setWheelSize(initial);
    return initial;
  });

  const wheelSizeOptions: SelectableListOption[] = useMemo(
    () =>
      WHEEL_SIZES.map((size) => ({
        type: "action",
        isSelected: wheelSize === size,
        label: formatCurrentLabel(getWheelSizeLabel(size), wheelSize === size),
        onSelect: () => {
          setWheelSize(size);
          setWheelSizeState(size);
        },
      })),
    [wheelSize]
  );

  // appearance preferences container - future options can be added alongside current.
  const options: SelectableListOption[] = useMemo(
    () => [
      {
        type: "actionSheet",
        label: "Battery icon",
        listOptions: batteryOptions,
        preview: SplitScreenPreview.Settings,
      },
      {
        type: "view",
        label: "Button color",
        viewId: "buttonColor",
        preview: SplitScreenPreview.Settings,
      },
      {
        type: "actionSheet",
        label: "Color scheme",
        listOptions: colorSchemeOptions,
        preview: SplitScreenPreview.Settings,
      },
      {
        type: "view",
        label: "Highlight color",
        viewId: "highlightColor",
        preview: SplitScreenPreview.Settings,
      },
      {
        type: "action",
        label: "Menu label",
        onSelect: showMenuLabelKeyboard,
      },
      {
        type: "view",
        label: "Shell color",
        viewId: "shellColor",
        preview: SplitScreenPreview.Settings,
      },
      {
        type: "view",
        label: "Wheel color",
        viewId: "wheelColor",
        preview: SplitScreenPreview.Settings,
      },
      {
        type: "actionSheet",
        label: "Wheel size",
        listOptions: wheelSizeOptions,
        preview: SplitScreenPreview.Settings,
      },
    ],
    [
      batteryOptions,
      colorSchemeOptions,
      showMenuLabelKeyboard,
    ]
  );

  return <SelectableListView viewId="visuals" options={options} />;
};

export const VisualsView = Object.assign(_VisualsView, {
  viewConfig: defineView({
    component: _VisualsView,
    type: "split",
    title: "Visuals",
    isSplitScreen: true,
    preview: SplitScreenPreview.Settings,
  }),
});
