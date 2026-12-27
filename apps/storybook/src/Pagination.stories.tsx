import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Pagination, type PaginationProps } from "@superuikit/components";

function ControlledPagination(props: PaginationProps) {
  const [page, setPage] = useState(props.currentPage ?? 1);
  return (
    <Pagination
      {...props}
      currentPage={page}
      onChange={(p) => {
        setPage(p);
        props.onChange?.(p);
      }}
    />
  );
}

const meta: Meta<typeof Pagination> = {
  title: "Navigation/Pagination",
  component: Pagination,
  argTypes: {
    size: {
      control: "select",
      options: ["mini", "compact", "default", "large"],
    },
    shape: { control: "radio", options: ["circle", "square"] },
    totalPages: { control: "number" },
    showFirstLast: { control: "boolean" },
    siblingCount: { control: "number" },
  },
  args: {
    totalPages: 10,
    currentPage: 1,
    onChange: () => {},
    size: "compact",
  },
  render: (args) => <ControlledPagination {...args} />,
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Square: Story = {
  args: { shape: "square" },
};

export const WithFirstLast: Story = {
  args: { totalPages: 20, showFirstLast: true },
};

export const SiblingCountTwo: Story = {
  args: { totalPages: 20, siblingCount: 2 },
};

/* ─── Sizes ──────────────────────────────────────────────────────────────────── */

export const Mini: Story = {
  args: { size: "mini" },
};

export const Compact: Story = {
  args: { size: "compact" },
};

export const SizeDefault: Story = {
  args: { size: "default" },
};

export const Large: Story = {
  args: { size: "large" },
};

export const FewPages: Story = {
  args: { totalPages: 3 },
};

export const PickAPage: Story = {
  args: { totalPages: 40, hasPagePicker: true, pageSizes: [10, 25, 50], pageSize: 25 },
};

/** It keeps the page and the number of rows itself. */
export const KeepsItself: Story = {
  render: () => <Pagination totalPages={12} defaultPage={3} pageSizes={[10, 25, 50]} defaultPageSize={25} />,
};

export const Round: Story = {
  args: { shape: "circle" },
};

/** Fewer numbers when there is less room, so the arrows stay on the same line. */
export const LittleRoom: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "16px" }}>
      {["100%", "300px", "240px", "150px"].map((maxWidth) => (
        <div key={maxWidth} style={{ maxWidth }}>
          <Pagination totalPages={20} defaultPage={10} />
        </div>
      ))}
    </div>
  ),
};
