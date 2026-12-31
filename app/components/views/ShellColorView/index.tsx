import { useMemo, useState } from "react";

import { SelectableListOption } from "@/components";
import SelectableListView from "@/components/SelectableListView";
import { SplitScreenPreview } from "@/components/previews";
import { defineView } from "@/components/views/defineView";
import { useMenuHideView } from "@/hooks";
import {
  ShellColor,
  getShellColor,
  setShellColor,
} from "@/utils/shellColor";

const SHELL_COLORS: readonly ShellColor[] = [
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

const getShellLabel = (color: ShellColor) =>
  color.charAt(0).toUpperCase() + color.slice(1);

const formatCurrentLabel = (label: string, isCurrent: boolean) =>
  isCurrent ? `${label} (Current)` : label;

const _ShellColorView = () => {
  useMenuHideView("shellColor");

  const [shellColor, setShellColorState] = useState<ShellColor>(
    () => {
      const initial = getShellColor();
      setShellColor(initial);
      return initial;
    }
  );

  const options: SelectableListOption[] = useMemo(
    () =>
      SHELL_COLORS.map((color) => ({
        type: "actionSheet",
        label: formatCurrentLabel(
          getShellLabel(color),
          shellColor === color
        ),
        listOptions: [
          {
            type: "action",
            label: "Apply",
            onSelect: () => {
              setShellColor(color);
              setShellColorState(color);
            },
          },
        ],
        preview: SplitScreenPreview.Settings,
      })),
    [shellColor]
  );

  return <SelectableListView viewId="shellColor" options={options} />;
};

export const ShellColorView = Object.assign(_ShellColorView, {
  viewConfig: defineView({
    component: _ShellColorView,
    type: "split",
    title: "Shell color",
    isSplitScreen: true,
    preview: SplitScreenPreview.Settings,
  }),
});
