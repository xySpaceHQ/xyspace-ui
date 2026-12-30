"use client";

import type { ComponentProps } from "react";
import { Button } from "./button";
import { cn } from "@/lib/utils";
import { IconTooltip } from "./icon-tooltip";

type TooltipButtonProps = ComponentProps<typeof Button> &
  Pick<ComponentProps<typeof IconTooltip>, "tooltip" | "side">;

/** An icon button that names itself in a tooltip. */
function TooltipButton({
  tooltip,
  side,
  className,
  ...props
}: TooltipButtonProps) {
  return (
    <IconTooltip tooltip={tooltip} side={side}>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={typeof tooltip === "string" ? tooltip : undefined}
        className={cn("rounded-full text-icon-subtle", className)}
        {...props}
      />
    </IconTooltip>
  );
}

export { TooltipButton };
