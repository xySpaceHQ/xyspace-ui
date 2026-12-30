"use client";

import * as React from "react";
import { GripVertical } from "lucide-react";
import { PiPushPinBold, PiPushPinFill } from "react-icons/pi";
import { Checkbox } from "@/components/ui/checkbox";
import { moveColumnId } from "@/lib/column-order";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/base-popover";
import MagnifyingGlass from "@/icons/MagnifyingGlass";
import { Button } from "@/components/ui/button";

export type ColumnPickerOption = {
  id: string;
  label: string;
  // Keeps the column shown: its checkbox is disabled and "Hide all" skips it
  canHide?: boolean;
};

type ColumnPickerProps = {
  columns: ColumnPickerOption[];
  // Ids of the columns currently shown
  visibleColumnIds: ReadonlySet<string> | string[];
  onVisibilityChange: (columnId: string, visible: boolean) => void;
  // Shows "Show all" / "Hide all" when given
  onAllVisibilityChange?: (visible: boolean) => void;
  // Shows a handle for moving columns when given, by dragging or with the
  // up/down arrow keys. Receives every column id in the new order. Moving is
  // unavailable while searching, when only some of the columns are listed.
  onReorder?: (columnIds: string[]) => void;
  // Ids of the columns currently pinned
  pinnedColumnIds?: ReadonlySet<string> | string[];
  // Shows a pin toggle on each column when given
  onPinChange?: (columnId: string, pinned: boolean) => void;
  // Set to false to leave out the move handles and pin toggles, e.g. when the
  // table's column headers already offer them
  showArrangement?: boolean;
  // The element that opens the picker, e.g. a button
  trigger: React.ReactElement;
  align?: "start" | "center" | "end";
  searchPlaceholder?: string;
  emptyMessage?: React.ReactNode;
  className?: string;
  listClassName?: string;
};

export function ColumnPicker({
  columns,
  visibleColumnIds,
  onVisibilityChange,
  onAllVisibilityChange,
  onReorder,
  pinnedColumnIds,
  onPinChange,
  showArrangement = true,
  trigger,
  align = "end",
  searchPlaceholder = "Search columns",
  emptyMessage = "No columns found.",
  className,
  listClassName,
}: ColumnPickerProps) {
  const [search, setSearch] = React.useState("");
  const searchRef = React.useRef<HTMLInputElement>(null);
  const [draggedId, setDraggedId] = React.useState<string | null>(null);
  const [dropTargetId, setDropTargetId] = React.useState<string | null>(null);

  const visibleIds = React.useMemo(
    () => new Set(visibleColumnIds),
    [visibleColumnIds],
  );

  const pinnedIds = React.useMemo(
    () => new Set(pinnedColumnIds),
    [pinnedColumnIds],
  );

  const filteredColumns = React.useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return columns;
    return columns.filter(
      (column) =>
        column.label.toLowerCase().includes(query) ||
        column.id.toLowerCase().includes(query),
    );
  }, [columns, search]);

  const visibleCount = columns.filter((column) =>
    visibleIds.has(column.id),
  ).length;
  const hasHiddenColumns = visibleCount < columns.length;
  const hasHideableVisibleColumns = columns.some(
    (column) => column.canHide !== false && visibleIds.has(column.id),
  );

  const columnIds = columns.map((column) => column.id);
  const canReorder = showArrangement && !!onReorder && !search.trim();

  const endDrag = () => {
    setDraggedId(null);
    setDropTargetId(null);
  };

  const dropOn = (targetId: string) => {
    if (draggedId && draggedId !== targetId) {
      onReorder?.(
        moveColumnId(columnIds, draggedId, columnIds.indexOf(targetId)),
      );
    }
    endDrag();
  };

  const moveByKey = (event: React.KeyboardEvent, columnId: string) => {
    const offset =
      event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
    if (!offset) return;
    event.preventDefault();
    const toIndex = columnIds.indexOf(columnId) + offset;
    if (toIndex < 0 || toIndex >= columnIds.length) return;
    onReorder?.(moveColumnId(columnIds, columnId, toIndex));
  };

  return (
    <Popover
      onOpenChange={(open) => {
        if (!open) setSearch("");
      }}
    >
      <PopoverTrigger render={trigger} />
      <PopoverContent
        align={align}
        initialFocus={searchRef}
        className={cn(
          "w-60 gap-1 rounded-10 bg-surface-base-01 p-2 shadow-4 ring-border-01",
          className,
        )}
      >
        <div className="flex items-center gap-2 rounded-md border border-border-01 px-2">
          <MagnifyingGlass className="size-4 shrink-0 text-icon-subtle" />
          <input
            ref={searchRef}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="h-8 w-full min-w-0 bg-transparent text-xs font-medium text-body outline-none placeholder:text-subtle"
          />
        </div>

        <div className="flex items-center justify-between px-1.5 pt-1 text-xs text-subtext-02">
          <span className="text-xs">
            {visibleCount} of {columns.length} shown
          </span>
          {onAllVisibilityChange && (
            <div className="flex items-center gap-2">
              <Button
                variant="unstyled"
                type="button"
                className="text-xs font-medium hover:text-body disabled:opacity-50"
                disabled={!hasHiddenColumns}
                onClick={() => onAllVisibilityChange(true)}
              >
                Show all
              </Button>
              <Button
                variant="unstyled"
                type="button"
                className="text-xs font-medium hover:text-body disabled:opacity-50"
                disabled={!hasHideableVisibleColumns}
                onClick={() => onAllVisibilityChange(false)}
              >
                Hide all
              </Button>
            </div>
          )}
        </div>

        <div
          role="group"
          className={cn("-mx-1 max-h-64 overflow-y-auto px-1", listClassName)}
        >
          {filteredColumns.length ? (
            filteredColumns.map((column) => {
              const checked = visibleIds.has(column.id);
              const pinned = pinnedIds.has(column.id);
              const isDropTarget =
                dropTargetId === column.id && draggedId !== column.id;
              const movesDown =
                !!draggedId &&
                columnIds.indexOf(draggedId) < columnIds.indexOf(column.id);
              return (
                <div
                  key={column.id}
                  data-column-id={column.id}
                  onDragOver={(event) => {
                    if (!draggedId) return;
                    event.preventDefault();
                    setDropTargetId(column.id);
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    dropOn(column.id);
                  }}
                  className={cn(
                    "flex w-full items-center gap-1 rounded-md px-1.5 text-xs font-medium text-body hover:bg-surface-level-02 has-focus-visible:bg-surface-level-02",
                    draggedId === column.id && "opacity-50",
                    isDropTarget &&
                      (movesDown
                        ? "shadow-[inset_0_-2px_0_var(--highlight-blue-100)]"
                        : "shadow-[inset_0_2px_0_var(--highlight-blue-100)]"),
                  )}
                >
                  {canReorder && (
                    <span
                      role="button"
                      tabIndex={0}
                      draggable
                      aria-label={`Move ${column.label}`}
                      title="Drag to move"
                      onDragStart={(event) => {
                        event.dataTransfer.effectAllowed = "move";
                        event.dataTransfer.setData("text/plain", column.id);
                        const row = event.currentTarget.parentElement;
                        if (row) event.dataTransfer.setDragImage(row, 8, 8);
                        setDraggedId(column.id);
                      }}
                      onDragEnd={endDrag}
                      onKeyDown={(event) => moveByKey(event, column.id)}
                      className="-ml-1 flex shrink-0 cursor-grab touch-none items-center rounded-sm text-icon-subtle outline-none hover:text-body focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
                    >
                      <GripVertical className="size-3.5" />
                    </span>
                  )}
                  <label
                    className={cn(
                      "flex min-w-0 flex-1 items-center gap-2 py-1.5 select-none",
                      column.canHide === false
                        ? "cursor-default"
                        : "cursor-pointer",
                    )}
                  >
                    <Checkbox
                      checked={checked}
                      disabled={column.canHide === false}
                      onCheckedChange={(value) =>
                        onVisibilityChange(column.id, value)
                      }
                      className="size-4 rounded-sm after:hidden"
                    />
                    <span className="truncate">{column.label}</span>
                  </label>
                  {showArrangement && onPinChange && (
                    <Button
                      variant="unstyled"
                      type="button"
                      aria-label={`Pin ${column.label}`}
                      aria-pressed={pinned}
                      title={pinned ? "Unpin column" : "Pin column"}
                      onClick={() => onPinChange(column.id, !pinned)}
                      className={cn(
                        "flex size-5 shrink-0 items-center justify-center rounded-sm outline-none hover:text-body focus-visible:ring-2 focus-visible:ring-ring",
                        pinned ? "text-body" : "text-icon-subtle",
                      )}
                    >
                      {pinned ? (
                        <PiPushPinFill className="size-3.5" />
                      ) : (
                        <PiPushPinBold className="size-3.5" />
                      )}
                    </Button>
                  )}

                  
                </div>
              );
            })
          ) : (
            <div className="px-1.5 py-4 text-center text-xs text-subtext-02">
              {emptyMessage}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
