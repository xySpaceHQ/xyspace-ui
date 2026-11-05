"use client";

import * as React from "react";
import type { Column } from "@tanstack/react-table";
import {
  ChevronDown,
} from "lucide-react";
import { PiPushPinBold, PiPushPinFill, PiSortDescendingBold, PiSortAscendingBold } from "react-icons/pi";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type DataTableColumnMenuProps<TData> = {
  column: Column<TData, unknown>;
  label: string;
  // Shows the pin item when given
  onPinChange?: (columnId: string, pinned: boolean) => void;
  // Left/right arrow keys on the trigger, for moving without a mouse
  onMoveByKey?: (offset: -1 | 1) => void;
};

export function DataTableColumnMenu<TData>({
  column,
  label,
  onPinChange,
  onMoveByKey,
}: DataTableColumnMenuProps<TData>) {
  const canSort = column.getCanSort();
  if (!canSort && !onPinChange) return null;

  const sorted = column.getIsSorted();
  const pinned = column.getIsPinned() === "left";

  // Choosing the active direction again clears it, since the header itself no
  // longer cycles through the sort states.
  const sort = (direction: "asc" | "desc") => {
    if (sorted === direction) column.clearSorting();
    else column.toggleSorting(direction === "desc");
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    const offset =
      event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (!offset || !onMoveByKey) return;
    event.preventDefault();
    onMoveByKey(offset);
  };

  return (
    // Not modal, so opening a menu doesn't lock scrolling on the table behind it
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label={`${label} column options`}
        onKeyDown={handleKeyDown}
        className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-sm text-icon-subtle outline-none hover:text-body focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:text-body"
      >
        <ChevronDown className="size-3.5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {canSort && (
          <>
            <DropdownMenuItem onSelect={() => sort("asc")}>
              <PiSortAscendingBold />
              Sort ascending
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => sort("desc")}>
              <PiSortDescendingBold />
              Sort descending
            </DropdownMenuItem>
          </>
        )}
        {canSort && onPinChange && <DropdownMenuSeparator />}
        {onPinChange && (
          <DropdownMenuItem onSelect={() => onPinChange(column.id, !pinned)}>
            {pinned ? <PiPushPinFill /> : <PiPushPinBold />}
            {pinned ? "Unpin column" : "Pin column"}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
