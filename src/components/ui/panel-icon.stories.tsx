import type { Meta, StoryObj } from "@storybook/react-vite";
import { ClearSearchButton } from "./clear-search-button";
import { PanelCloseIcon } from "./panel-icon";

const meta = {
  title: "UI/PanelIcon",
  parameters: { layout: "centered" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Close: Story = {
  render: () => <PanelCloseIcon />,
};

export const ClearSearch: Story = {
  render: () => (
    <div className="relative h-8 w-40">
      <ClearSearchButton onClick={() => {}} />
    </div>
  ),
};
