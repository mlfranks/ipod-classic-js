import { useMemo, useState } from "react";

import { SelectableListOption } from "@/components";
import SelectableListView from "@/components/SelectableListView";
import { SplitScreenPreview } from "@/components/previews";
import { defineView } from "@/components/views/defineView";
import { useMenuHideView } from "@/hooks";
import {
  HighlightColor,
  getHighlightColor,
  setHighlightColor,
} from "@/utils/highlightColor";

const HIGHLIGHT_COLORS: readonly HighlightColor[] = ["blue", "red", "green"];

const getHighlightLabel = (color: HighlightColor) =>
  color.charAt(0).toUpperCase() + color.slice(1);

const formatCurrentLabel = (label: string, isCurrent: boolean) =>
  isCurrent ? `${label} (Current)` : label;

const _HighlightColorView = () => {
  useMenuHideView("highlightColor");

  const [highlightColor, setHighlightColorState] = useState<HighlightColor>(
    () => {
      const initial = getHighlightColor();
      setHighlightColor(initial);
      return initial;
    }
  );

  const options: SelectableListOption[] = useMemo(
    () =>
      HIGHLIGHT_COLORS.map((color) => ({
        type: "actionSheet",
        label: formatCurrentLabel(
          getHighlightLabel(color),
          highlightColor === color
        ),
        listOptions: [
          {
            type: "action",
            label: "Apply",
            onSelect: () => {
              setHighlightColor(color);
              setHighlightColorState(color);
            },
          },
        ],
        preview: SplitScreenPreview.Settings,
      })),
    [highlightColor]
  );

  return <SelectableListView viewId="highlightColor" options={options} />;
};

export const HighlightColorView = Object.assign(_HighlightColorView, {
  viewConfig: defineView({
    component: _HighlightColorView,
    type: "split",
    title: "Highlight color",
    isSplitScreen: true,
    preview: SplitScreenPreview.Settings,
  }),
});
