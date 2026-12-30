import { useEffect, useMemo, useState } from "react";
// useState to watch localStorage to trigger re-render when Setting toggled
// useEffect to live update MENU text

import { defineView } from "@/components/views/defineView";
import { SelectableList, SelectableListOption } from "@/components";
import SelectableListView from "@/components/SelectableListView";
import { SplitScreenPreview } from "@/components/previews";
import { useKeyboardInput, useMenuHideView, useSettings } from "@/hooks";
import { getShowBattery, setShowBattery } from "@/utils/batteryIcon";
import {
  ColorScheme,
  getColorSchemeDisplayName,
} from "@/utils/colorScheme";
import {
  HighlightColor,
  getHighlightColor,
  setHighlightColor,
} from "@/utils/highlightColor";
import { MENU_LABEL_CHANGE_EVENT, setMenuLabel } from "@/utils/menuLabel";

const COLOR_SCHEMES: readonly ColorScheme[] = ["default", "dark"];
const HIGHLIGHT_COLORS: readonly HighlightColor[] = ["blue", "red", "green"];

const getHighlightLabel = (color: HighlightColor) =>
  color.charAt(0).toUpperCase() + color.slice(1);

const formatCurrentLabel = (label: string, isCurrent: boolean) =>
  isCurrent ? `${label} (Current)` : label;

const _VisualsView = () => {
  useMenuHideView("visuals");
  const { colorScheme, setColorScheme } = useSettings();

  const [highlightColor, setHighlightColorState] = useState<HighlightColor>(
    () => {
      const initial = getHighlightColor();
      setHighlightColor(initial);
      return initial;
    }
  );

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

  const highlightColorOptions: SelectableListOption[] = useMemo(
    () =>
      HIGHLIGHT_COLORS.map((color) => ({
        type: "action",
        isSelected: highlightColor === color,
        label: formatCurrentLabel(
          getHighlightLabel(color),
          highlightColor === color
        ),
        onSelect: () => {
          setHighlightColor(color);
          setHighlightColorState(color);
        },
      })),
    [highlightColor]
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

  // appearance preferences container - future options can be added alongside Highlight color.
  const options: SelectableListOption[] = useMemo(
    () => [
      {
        type: "actionSheet",
        label: "Battery icon",
        listOptions: batteryOptions,
        preview: SplitScreenPreview.Settings,
      },
      {
        type: "actionSheet",
        label: "Color scheme",
        listOptions: colorSchemeOptions,
        preview: SplitScreenPreview.Settings,
      },
      {
        type: "actionSheet",
        label: "Highlight color",
        listOptions: highlightColorOptions,
        preview: SplitScreenPreview.Settings,
      },
      {
        type: "action",
        label: "Menu label",
        onSelect: showMenuLabelKeyboard,
      },
    ],
    [
      batteryOptions,
      colorSchemeOptions,
      highlightColorOptions,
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
