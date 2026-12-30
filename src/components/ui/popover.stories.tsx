import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "./popover";

const meta = {
  title: "UI/Popover",
  parameters: { layout: "centered" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Popover defaultOpen>
      <PopoverTrigger asChild>
        <Button size="sm">Open</Button>
      </PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Title</PopoverTitle>
        Content
      </PopoverContent>
    </Popover>
  ),
};
