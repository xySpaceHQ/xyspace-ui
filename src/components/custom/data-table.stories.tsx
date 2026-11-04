import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import type { ColumnDef, Row } from "@tanstack/react-table"
import { expect, waitFor, within } from "storybook/test"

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
