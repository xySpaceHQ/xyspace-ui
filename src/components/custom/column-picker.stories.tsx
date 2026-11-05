import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fireEvent, screen, userEvent, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"

import { ColumnPicker, type ColumnPickerOption } from "./column-picker"

const COLUMNS: ColumnPickerOption[] = [
  { id: "id", label: "ID" },
  { id: "map", label: "Map", canHide: false },
  { id: "status", label: "Status" },
  { id: "notes", label: "Notes" },
]

const ArrangeableColumnPicker = () => {
  const [columnIds, setColumnIds] = React.useState(
    COLUMNS.map((column) => column.id)
  )
  const [visibleIds, setVisibleIds] = React.useState(columnIds)
  const [pinnedIds, setPinnedIds] = React.useState(["id"])

  return (
    <ColumnPicker
      columns={columnIds.map((id) => COLUMNS.find((c) => c.id === id)!)}
      visibleColumnIds={visibleIds}
      onVisibilityChange={(id, visible) =>
        setVisibleIds((ids) =>
          visible ? [...ids, id] : ids.filter((other) => other !== id)
        )
      }
      onAllVisibilityChange={(visible) =>
        setVisibleIds(
          COLUMNS.filter((c) => visible || c.canHide === false).map((c) => c.id)
        )
      }
      onReorder={setColumnIds}
      pinnedColumnIds={pinnedIds}
      onPinChange={(id, pinned) =>
        setPinnedIds((ids) =>
          pinned ? [...ids, id] : ids.filter((other) => other !== id)
        )
      }
      trigger={<Button variant="outline">Columns</Button>}
    />
  )
}

const listedColumnIds = () =>
  Array.from(document.querySelectorAll("[data-column-id]")).map((row) =>
    row.getAttribute("data-column-id")
  )

const meta: Meta<typeof ArrangeableColumnPicker> = {
  title: "Custom/ColumnPicker",
  component: ArrangeableColumnPicker,
}

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const MovesWithKeyboard: Story = {
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Columns" }))
    const handle = await screen.findByRole("button", { name: "Move ID" })
    handle.focus()
    await userEvent.keyboard("{ArrowDown}")
    await expect(listedColumnIds()).toEqual(["map", "id", "status", "notes"])
    // Focus stays on the handle so the column can keep moving
    await userEvent.keyboard("{ArrowDown}")
    await expect(listedColumnIds()).toEqual(["map", "status", "id", "notes"])
  },
}

export const MovesByDragging: Story = {
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Columns" }))
    const handle = await screen.findByRole("button", { name: "Move Notes" })
    const target = document.querySelector('[data-column-id="map"]')!
    const dataTransfer = new DataTransfer()
    fireEvent.dragStart(handle, { dataTransfer })
    fireEvent.dragOver(target, { dataTransfer })
    fireEvent.drop(target, { dataTransfer })
    await waitFor(() =>
      expect(listedColumnIds()).toEqual(["id", "notes", "map", "status"])
    )
  },
}

export const PinsColumns: Story = {
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Columns" }))
    const pinId = await screen.findByRole("button", { name: "Pin ID" })
    const pinStatus = screen.getByRole("button", { name: "Pin Status" })
    await expect(pinId).toHaveAttribute("aria-pressed", "true")
    await expect(pinStatus).toHaveAttribute("aria-pressed", "false")
    await userEvent.click(pinStatus)
    await expect(pinStatus).toHaveAttribute("aria-pressed", "true")
  },
}

export const KeepsUnhideableColumnsShown: Story = {
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Columns" }))
    await userEvent.click(await screen.findByRole("button", { name: "Hide all" }))
    await expect(screen.getByText("1 of 4 shown")).toBeInTheDocument()
    await expect(screen.getByRole("button", { name: "Hide all" })).toBeDisabled()
  },
}

export const HidesArrangement: Story = {
  render: () => (
    <ColumnPicker
      columns={COLUMNS}
      visibleColumnIds={COLUMNS.map((column) => column.id)}
      onVisibilityChange={() => {}}
      onReorder={() => {}}
      onPinChange={() => {}}
      showArrangement={false}
      trigger={<Button variant="outline">Columns</Button>}
    />
  ),
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Columns" }))
    await screen.findByRole("checkbox", { name: "ID" })
    await expect(screen.queryByRole("button", { name: "Move ID" })).toBeNull()
    await expect(screen.queryByRole("button", { name: "Pin ID" })).toBeNull()
  },
}
