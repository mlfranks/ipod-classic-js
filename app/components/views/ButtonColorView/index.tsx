import { useMemo, useState } from "react";

import { SelectableListOption } from "@/components";
import SelectableListView from "@/components/SelectableListView";
import { SplitScreenPreview } from "@/components/previews";
import { defineView } from "@/components/views/defineView";
import { useMenuHideView } from "@/hooks";
import {
  ButtonColor,
  getButtonColor,
  setButtonColor,
} from "@/utils/buttonColor";

const BUTTON_COLORS: readonly ButtonColor[] = [
  "shell",
  "theme",
  "silver",
  "black",
  "purple",
  "blue",
  "green",
  "yellow",
  "orange",
  "pink",
  "red",
];

const getButtonLabel = (color: ButtonColor) =>
  color.charAt(0).toUpperCase() + color.slice(1);

const formatCurrentLabel = (label: string, isCurrent: boolean) =>
  isCurrent ? `${label} (Current)` : label;

const _ButtonColorView = () => {
  useMenuHideView("buttonColor");

  const [buttonColor, setButtonColorState] = useState<ButtonColor>(
    () => {
      const initial = getButtonColor();
      setButtonColor(initial);
      return initial;
    }
  );

  const options: SelectableListOption[] = useMemo(
    () =>
      BUTTON_COLORS.map((color) => ({
        type: "actionSheet",
        label: formatCurrentLabel(
          getButtonLabel(color),
          buttonColor === color
        ),
        listOptions: [
          {
            type: "action",
            label: "Apply",
            onSelect: () => {
              setButtonColor(color);
              setButtonColorState(color);
            },
          },
        ],
        preview: SplitScreenPreview.Settings,
      })),
    [buttonColor]
  );

  return <SelectableListView viewId="buttonColor" options={options} />;
};

export const ButtonColorView = Object.assign(_ButtonColorView, {
  viewConfig: defineView({
    component: _ButtonColorView,
    type: "split",
    title: "Button color",
    isSplitScreen: true,
    preview: SplitScreenPreview.Settings,
  }),
});
