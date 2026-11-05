import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import type { ColumnDef, Row } from "@tanstack/react-table"
import {
  expect,
  fireEvent,
  screen,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { DataTable } from "./data-table"

interface Person {
  id: string
  name: string
  email: string
  role: string
}

const people: Person[] = Array.from({ length: 24 }).map((_, index) => ({
  id: `${index + 1}`,
  name: `Person ${index + 1}`,
  email: `person${index + 1}@example.com`,
  role: ["Admin", "Editor", "Viewer"][index % 3],
}))

const columns: ColumnDef<Person>[] = [
  { accessorKey: "name", header: "Name" },
  { accessorKey: "email", header: "Email" },
  { accessorKey: "role", header: "Role" },
]

const meta: Meta<typeof DataTable<Person, unknown>> = {
  title: "Custom/DataTable",
  component: DataTable,
  parameters: {
    layout: "padded",
  },
}

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    columns,
    data: people,
  },
}

export const WithColumnVisibility: Story = {
  args: {
    columns,
    data: people,
    showColumnVisibility: true,
  },
}

export const Loading: Story = {
  args: {
    columns,
    data: [],
    isLoading: true,
  },
}

export const Empty: Story = {
  args: {
    columns,
    data: [],
  },
}

export const GridView: Story = {
  args: {
    columns,
    data: people,
    enableGridView: true,
  },
}

const manyPeople: Person[] = Array.from({ length: 100 }).map((_, index) => ({
  id: `${index + 1}`,
  name: `Person ${index + 1}`,
  email: `person${index + 1}@example.com`,
  role: ["Admin", "Editor", "Viewer"][index % 3],
}))

// The table scrolls inside whatever height its parent gives it, with the
// header staying in view.
export const Scrollable: Story = {
  args: {
    columns,
    data: manyPeople,
    className: "h-96",
  },
}

const INFINITE_PAGE_SIZE = 20

const InfiniteDataTable = (
  args: React.ComponentProps<typeof DataTable<Person, unknown>>
) => {
  const [count, setCount] = React.useState(INFINITE_PAGE_SIZE)
  const [isFetchingMore, setIsFetchingMore] = React.useState(false)

  const loadMore = () => {
    setIsFetchingMore(true)
    setTimeout(() => {
      setCount((current) => current + INFINITE_PAGE_SIZE)
      setIsFetchingMore(false)
    }, 300)
  }

  return (
    <DataTable
      {...args}
      data={manyPeople.slice(0, count)}
      hasMore={count < manyPeople.length}
      isFetchingMore={isFetchingMore}
      onLoadMore={loadMore}
    />
  )
}

// Rows are handed over in batches: the next batch is requested when the end of
// the loaded rows scrolls into view.
export const HighlightedRow: Story = {
  args: {
    columns,
    data: people,
    pinnedColumns: ["name"],
    isRowHighlighted: (row) => row.original.id === "2",
  },
  play: async ({ canvasElement }) => {
    const highlighted = canvasElement.querySelectorAll("tr[data-highlighted]")
    await expect(highlighted).toHaveLength(1)
    await expect(highlighted[0]).toHaveTextContent("Person 2")

    // Pinned cells must take the highlight too, or they'd show as a gap in it
    const [pinnedCell, regularCell] = Array.from(
      highlighted[0].querySelectorAll("td")
    ).map((cell) => getComputedStyle(cell).backgroundColor)
    const plainCell = getComputedStyle(
      canvasElement.querySelector("tbody tr:not([data-highlighted]) td")!
    ).backgroundColor
    await expect(pinnedCell).toBe(regularCell)
    await expect(pinnedCell).not.toBe(plainCell)
  },
}

export const InfiniteScroll: Story = {
  args: {
    columns,
    data: [],
    paginationMode: "infinite",
    className: "h-96",
  },
  render: (args) => <InfiniteDataTable {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getAllByRole("row")).toHaveLength(
      INFINITE_PAGE_SIZE + 1
    )

    const scroller = canvasElement.querySelector<HTMLElement>(
      '[data-slot="table-container"]'
    )!.parentElement!
    scroller.scrollTop = scroller.scrollHeight

    await waitFor(() =>
      expect(canvas.getAllByRole("row").length).toBeGreaterThan(
        INFINITE_PAGE_SIZE + 1
      )
    )
    await expect(canvas.queryByText("Page 1 of 1")).not.toBeInTheDocument()
  },
}

const renderPersonCard = (row: Row<Person>) => (
  <div className="h-40 rounded-lg border bg-card p-4">{row.original.name}</div>
)

// The grid loads its next batch the same way, with skeleton cards at the end
// while it comes in.
export const InfiniteScrollGrid: Story = {
  args: {
    columns,
    data: [],
    paginationMode: "infinite",
    viewMode: "grid",
    className: "h-96",
    renderGridCard: renderPersonCard,
  },
  render: (args) => <InfiniteDataTable {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByText("Person 21")).not.toBeInTheDocument()

    const scroller = canvas.getByText("Person 1").closest(".overflow-auto")!
    scroller.scrollTop = scroller.scrollHeight

    await expect(await canvas.findByText("Person 21")).toBeInTheDocument()
  },
}

// With no height of its own the grid grows with its rows, and it's the
// container around it that scrolls. Nothing more loads until that scrolls down.
export const InfiniteScrollGridInScrollingParent: Story = {
  args: {
    columns,
    data: [],
    paginationMode: "infinite",
    viewMode: "grid",
    renderGridCard: renderPersonCard,
  },
  render: (args) => (
    <div data-testid="scroller" className="h-96 overflow-auto">
      <InfiniteDataTable {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const scroller = canvas.getByTestId("scroller")

    await new Promise((resolve) => setTimeout(resolve, 600))
    await expect(canvas.queryByText("Person 21")).not.toBeInTheDocument()

    scroller.scrollTop = scroller.scrollHeight

    await expect(await canvas.findByText("Person 21")).toBeInTheDocument()
    await expect(canvas.queryByText("Person 41")).not.toBeInTheDocument()
  },
}

const ArrangeableDataTable = (
  args: React.ComponentProps<typeof DataTable<Person, unknown>>
) => {
  const [columnIds, setColumnIds] = React.useState(["name", "email", "role"])
  const [pinned, setPinned] = React.useState(["name"])
  const ordered = [
    ...columnIds.filter((id) => pinned.includes(id)),
    ...columnIds.filter((id) => !pinned.includes(id)),
  ]
  return (
    <DataTable
      {...args}
      columns={ordered.map(
        (id) => columns.find((c) => "accessorKey" in c && c.accessorKey === id)!
      )}
      data={people}
      enableColumnMenu
      pinnedColumns={pinned}
      onColumnReorder={setColumnIds}
      onColumnPinChange={(id, pin) =>
        setPinned((ids) =>
          pin ? [...ids, id] : ids.filter((other) => other !== id)
        )
      }
    />
  )
}

const headerIds = (canvasElement: HTMLElement) =>
  Array.from(canvasElement.querySelectorAll("th[data-column-id]")).map((th) =>
    th.getAttribute("data-column-id")
  )

const headerCell = (canvasElement: HTMLElement, id: string) =>
  canvasElement.querySelector(`th[data-column-id="${id}"]`)!

const dragHeader = (canvasElement: HTMLElement, from: string, to: string) => {
  const dataTransfer = new DataTransfer()
  fireEvent.dragStart(headerCell(canvasElement, from), { dataTransfer })
  fireEvent.dragOver(headerCell(canvasElement, to), { dataTransfer })
  fireEvent.drop(headerCell(canvasElement, to), { dataTransfer })
  fireEvent.dragEnd(headerCell(canvasElement, from), { dataTransfer })
}

export const ColumnMenu: Story = {
  render: (args) => <ArrangeableDataTable {...args} />,
}

export const MovesColumnsByDragging: Story = {
  render: (args) => <ArrangeableDataTable {...args} />,
  play: async ({ canvasElement }) => {
    dragHeader(canvasElement, "role", "email")
    await waitFor(() =>
      expect(headerIds(canvasElement)).toEqual(["name", "role", "email"])
    )
    // Pinned columns stay on the left, so a drop across the pin does nothing
    dragHeader(canvasElement, "email", "name")
    await expect(headerIds(canvasElement)).toEqual(["name", "role", "email"])
  },
}

export const MovesColumnsWithKeyboard: Story = {
  render: (args) => <ArrangeableDataTable {...args} />,
  play: async ({ canvasElement }) => {
    within(canvasElement)
      .getByRole("button", { name: "Email column options" })
      .focus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(headerIds(canvasElement)).toEqual(["name", "role", "email"])
    // Focus stays on the button so the column can keep moving
    await userEvent.keyboard("{ArrowLeft}")
    await expect(headerIds(canvasElement)).toEqual(["name", "email", "role"])
  },
}

export const PinsFromColumnMenu: Story = {
  render: (args) => <ArrangeableDataTable {...args} />,
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Role column options" })
    )
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Pin column" })
    )
    await waitFor(() =>
      expect(headerIds(canvasElement)).toEqual(["name", "role", "email"])
    )
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Role column options" })
    )
    await expect(
      await screen.findByRole("menuitem", { name: "Unpin column" })
    ).toBeInTheDocument()
  },
}

export const SortsFromColumnMenu: Story = {
  render: (args) => <ArrangeableDataTable {...args} />,
  play: async ({ canvasElement }) => {
    const firstName = () =>
      canvasElement.querySelector("tbody tr td")?.textContent
    const options = () =>
      within(canvasElement).getByRole("button", { name: "Name column options" })

    await userEvent.click(options())
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Sort descending" })
    )
    await waitFor(() => expect(firstName()).toBe("Person 24"))

    // Choosing the active direction again clears the sort
    await userEvent.click(options())
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Sort descending" })
    )
    await waitFor(() => expect(firstName()).toBe("Person 1"))
  },
}

export const PickerArrangementIsOptIn: Story = {
  render: (args) => <ArrangeableDataTable {...args} showColumnVisibility />,
  play: async ({ canvasElement }) => {
    await userEvent.click(canvasElement.querySelector("button")!)
    await screen.findByRole("checkbox", { name: "name" })
    await expect(screen.queryByRole("button", { name: "Pin name" })).toBeNull()
  },
}

export const PickerArrangementShown: Story = {
  render: (args) => (
    <ArrangeableDataTable
      {...args}
      showColumnVisibility
      showColumnPickerArrangement
    />
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(canvasElement.querySelector("button")!)
    await expect(
      await screen.findByRole("button", { name: "Pin name" })
    ).toHaveAttribute("aria-pressed", "true")
    await expect(
      screen.getByRole("button", { name: "Move name" })
    ).toBeInTheDocument()
  },
}

const columnWidth = (canvasElement: HTMLElement, columnId: string) =>
  canvasElement
    .querySelector(`th[data-column-id="${columnId}"]`)!
    .getBoundingClientRect().width

const dragHandleBy = (handle: HTMLElement, distance: number) => {
  const startX = handle.getBoundingClientRect().right
  fireEvent.mouseDown(handle, { clientX: startX })
  fireEvent.mouseMove(document, { clientX: startX + distance })
  fireEvent.mouseUp(document, { clientX: startX + distance })
}

export const ColumnResizing: Story = {
  args: {
    columns,
    data: people,
    enableColumnResizing: true,
  },
}

export const ResizesColumnsByDragging: Story = {
  args: ColumnResizing.args,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const startName = columnWidth(canvasElement, "name")
    const startEmail = columnWidth(canvasElement, "email")

    dragHandleBy(canvas.getByRole("separator", { name: "Resize name column" }), 80)
    await waitFor(() =>
      expect(columnWidth(canvasElement, "name")).toBeCloseTo(startName + 80, 0)
    )
    await expect(columnWidth(canvasElement, "email")).toBeCloseTo(startEmail, 0)

    dragHandleBy(canvas.getByRole("separator", { name: "Resize email column" }), -5000)
    await waitFor(() => expect(columnWidth(canvasElement, "email")).toBe(40))
  },
}

export const ResizesColumnsWithKeyboard: Story = {
  args: ColumnResizing.args,
  play: async ({ canvasElement }) => {
    const handle = within(canvasElement).getByRole("separator", {
      name: "Resize name column",
    })
    const start = columnWidth(canvasElement, "name")

    fireEvent.keyDown(handle, { key: "ArrowRight" })
    await waitFor(() =>
      expect(columnWidth(canvasElement, "name")).toBeCloseTo(start + 10, 0)
    )
    fireEvent.keyDown(handle, { key: "ArrowLeft" })
    await waitFor(() =>
      expect(columnWidth(canvasElement, "name")).toBeCloseTo(start, 0)
    )
  },
}

export const ResizingDoesNotSort: Story = {
  args: ColumnResizing.args,
  play: async ({ canvasElement }) => {
    const handle = within(canvasElement).getByRole("separator", {
      name: "Resize name column",
    })
    dragHandleBy(handle, 40)
    fireEvent.click(handle)

    const header = headerCell(canvasElement, "name")
    await expect(header).not.toHaveTextContent("↑")

    // The next click on the header itself still sorts
    fireEvent.mouseDown(header)
    fireEvent.click(header)
    await waitFor(() => expect(header).toHaveTextContent("↑"))
  },
}

export const ResizingCanBeTurnedOffPerColumn: Story = {
  args: {
    data: people,
    enableColumnResizing: true,
    columns: [
      { accessorKey: "name", header: "Name", enableResizing: false },
      { accessorKey: "email", header: "Email" },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByRole("separator", { name: "Resize name column" })).toBeNull()
    await expect(canvas.getByRole("separator", { name: "Resize email column" })).toBeVisible()
  },
}

export const ResizingIsOptIn: Story = {
  args: { columns, data: people },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole("separator")).toBeNull()
  },
}

// Resize handles alongside the dropdowns, a pinned column and movable headers
export const ColumnResizingWithArrangement: Story = {
  args: { enableColumnResizing: true },
  render: (args) => <ArrangeableDataTable {...args} />,
}
