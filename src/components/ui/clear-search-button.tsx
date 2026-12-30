import { X } from "@/icons";
import { IconTooltip } from "./icon-tooltip";
import { Button } from "@/components/ui/button";

/** Empties the search box it's placed in. */
function ClearSearchButton({
  onClick,
  label = "Clear search",
}: {
  onClick: () => void;
  label?: string;
}) {
  return (
    <IconTooltip
      tooltip={label}
      className="absolute top-1/2 right-2 -translate-y-1/2"
    >
      <Button
        variant="unstyled"
        type="button"
        aria-label={label}
        onClick={onClick}
        className="text-icon-subtle hover:bg-btn-icon-hover hover:text-icon-default flex size-5 items-center justify-center rounded-full"
      >
        <X className="size-3.5" />
      </Button>
    </IconTooltip>
  );
}

export { ClearSearchButton };
