import { useMemo, useState } from "react";

import { SelectableListOption } from "@/components";
import SelectableListView from "@/components/SelectableListView";
import { SplitScreenPreview } from "@/components/previews";
import { defineView } from "@/components/views/defineView";
import {
  WHEEL_COLORS,
  WheelColor,
  getWheelColor,
  setWheelColor,
} from "@/utils/wheelColor";

const getWheelLabel = (color: WheelColor) =>
  color.charAt(0).toUpperCase() + color.slice(1);

const formatCurrentLabel = (label: string, isCurrent: boolean) =>
  isCurrent ? `${label} (Current)` : label;

const _WheelColorView = () => {

  const [wheelColor, setWheelColorState] = useState<WheelColor>(
    () => {
      const initial = getWheelColor();
      setWheelColor(initial);
      return initial;
    }
  );

  const options: SelectableListOption[] = useMemo(
    () =>
      WHEEL_COLORS.map((color) => ({
        type: "actionSheet",
        label: formatCurrentLabel(
          getWheelLabel(color),
          wheelColor === color
        ),
        listOptions: [
          {
            type: "action",
            label: "Apply",
            onSelect: () => {
              setWheelColor(color);
              setWheelColorState(color);
            },
          },
        ],
        preview: SplitScreenPreview.Settings,
      })),
    [wheelColor]
  );

  return <SelectableListView viewId="wheelColor" options={options} />;
};

export const WheelColorView = Object.assign(_WheelColorView, {
  viewConfig: defineView({
    component: _WheelColorView,
    type: "split",
    title: "Wheel color",
    isSplitScreen: true,
    preview: SplitScreenPreview.Settings,
  }),
});
