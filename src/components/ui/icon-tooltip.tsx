"use client";

import type { ComponentProps, FocusEvent, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

type IconTooltipProps = {
  tooltip: ReactNode;
  side?: ComponentProps<typeof TooltipContent>["side"];
  /** For the span around the control, e.g. to position it. */
  className?: string;
  children: ReactNode;
};

/** Closing a menu or dialog focuses its button again, which isn't a hover. */
const ignoreMouseFocus = (event: FocusEvent<HTMLElement>) => {
  if (!event.target.matches(":focus-visible")) event.preventDefault();
};

/** Names an icon control on hover or keyboard focus. */
function IconTooltip({
  tooltip,
  side = "bottom",
  className,
  children,
}: IconTooltipProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {/* The span keeps the tooltip working while the control is disabled */}
        <span
          className={cn("inline-flex", className)}
          onFocus={ignoreMouseFocus}
        >
          {children}
        </span>
      </TooltipTrigger>
      <TooltipContent side={side} sideOffset={6}>
        {tooltip}
      </TooltipContent>
    </Tooltip>
  );
}

export { IconTooltip };
