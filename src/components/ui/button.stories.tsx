import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Button } from "./button";

const meta = {
  title: "UI/Button",
  component: Button,
  parameters: {
    layout: "centered",
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <Button variant="secondary">Default Button</Button>,
};

export const Small: Story = {
  render: () => <Button size="sm">Small Button</Button>,
};

export const Large: Story = {
  render: () => <Button size="lg">Small Button</Button>,
};

export const WithIcon: Story = {
  render: () => (
    <Button>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        className="size-4"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m6-6H6" />
      </svg>
      Button with Icon
    </Button>
  ),
};

/** Adds no styles of its own, so `className` is the whole look. */
export const Unstyled: Story = {
  render: () => (
    <Button
      variant="unstyled"
      type="button"
      className="bg-surface-level-01 hover:bg-surface-level-02 rounded-14 flex w-64 flex-col items-start gap-1 p-4 text-left"
    >
      <span className="text-body text-sm font-medium">Start from scratch</span>
      <span className="text-subtext-02 text-xs">
        A card that is one big button, with text that wraps.
      </span>
    </Button>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button");
    await expect(button).not.toHaveClass("whitespace-nowrap");
    await expect(button).not.toHaveClass("justify-center");
    await expect(button).toHaveClass("flex-col");
  },
};

export const AsChild: Story = {
  render: () => (
    <Button asChild>
      <a href="#">Button as Child</a>
    </Button>
  ),
};

export const AsChildWithIcon: Story = {
  render: () => (
    <Button asChild>
      <a href="#">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="size-4"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 6v12m6-6H6"
          />
        </svg>
        Button as Child with Icon
      </a>
    </Button>
  ),
};

export const WithIconOnly: Story = {
  render: () => (
    <Button>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        className="size-4"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m6-6H6" />
      </svg>
    </Button>
  ),
};

export const Disabled: Story = {
  render: () => <Button disabled>Default Button</Button>,
};
