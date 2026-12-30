import type { ReactNode } from "react";
import { X } from "@/icons";
import { IconTooltip } from "./icon-tooltip";

type PanelIconProps = {
  tooltip: ReactNode;
  children: ReactNode;
};

/** An icon for a SectionContainer's own buttons, which can't take a tooltip. */
function PanelIcon({ tooltip, children }: PanelIconProps) {
  return (
    // Fills the button, so the tooltip shows anywhere on it
    <IconTooltip
      tooltip={tooltip}
      className="size-8 items-center justify-center"
    >
      {children}
    </IconTooltip>
  );
}

function PanelCloseIcon({ tooltip = "Close" }: { tooltip?: ReactNode }) {
  return (
    <PanelIcon tooltip={tooltip}>
      <X className="size-5" />
    </PanelIcon>
  );
}

export { PanelCloseIcon, PanelIcon };
