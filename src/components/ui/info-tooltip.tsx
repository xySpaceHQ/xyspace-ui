"use client";

import { PiInfo } from "react-icons/pi";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";
import { Button } from "@/components/ui/button";

/** An info icon that explains a setting on hover or keyboard focus. */
function InfoTooltip({ tooltip }: { tooltip: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="unstyled"
          type="button"
          aria-label={tooltip}
          className="text-subtext-02 hover:text-body inline-flex shrink-0 rounded-full"
        >
          <PiInfo aria-hidden className="size-3.5" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-56">
        {tooltip}
      </TooltipContent>
    </Tooltip>
  );
}

export { InfoTooltip };
