import { useEffect, useState } from "react";
import {
  DEFAULT_MENU_LABEL,
  MENU_LABEL_CHANGE_EVENT,
  getMenuLabel,
} from "@/utils/menuLabel";

interface Props {
  color: string;
}

const MenuIcon = ({ color }: Props) => {
  const [label, setLabel] = useState(DEFAULT_MENU_LABEL);

  useEffect(() => {
    setLabel(getMenuLabel());
    const onChange = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      setLabel(detail || getMenuLabel());
    };
    window.addEventListener(MENU_LABEL_CHANGE_EVENT, onChange);
    return () => window.removeEventListener(MENU_LABEL_CHANGE_EVENT, onChange);
  }, []);

  return (
    <span
      style={{
        color,
        fontSize: 16,
        fontWeight: 600,
        letterSpacing: "0.02em",
        textTransform: "uppercase",
        lineHeight: 1,
        userSelect: "none",
      }}
    >
      {label}
    </span>
  );
};

export default MenuIcon;
