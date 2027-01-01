import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { axe } from "vitest-axe";
import { createStyleResolver } from "../test-utils/cascade";
import { Paragraph } from "./Paragraph";

describe("Paragraph", () => {
  it("renders without crashing", () => {
    render(<Paragraph>Body text</Paragraph>);
    expect(screen.getByText("Body text")).toBeInTheDocument();
  });

  it("renders as p by default", () => {
    render(<Paragraph>text</Paragraph>);
    expect(screen.getByText("text").tagName).toBe("P");
  });

  it("renders as a different element via as prop", () => {
    render(<Paragraph as="span">text</Paragraph>);
    expect(screen.getByText("text").tagName).toBe("SPAN");
  });

  it("applies default weight from scale token", () => {
    render(<Paragraph>text</Paragraph>);
    const el = screen.getByText("text");
    expect(el.style.getPropertyValue("--paragraph-font-weight")).toBe(
      "var(--typography-scale-paragraph-medium-font-weight)",
    );
  });

  it.each(["large", "medium", "small", "xsmall"] as const)("applies size=%s", (size) => {
    render(<Paragraph size={size}>text</Paragraph>);
    const el = screen.getByText("text");
    expect(el.style.getPropertyValue("--paragraph-font-size")).toContain(
      `paragraph-${size}`,
    );
  });

  it("applies truncate class", () => {
    render(<Paragraph truncate>long text</Paragraph>);
    expect(screen.getByText("long text")).toHaveClass("superui-paragraph--truncate");
  });

  it("does not apply truncate class by default", () => {
    render(<Paragraph>text</Paragraph>);
    expect(screen.getByText("text")).not.toHaveClass("superui-paragraph--truncate");
  });

  it("applies custom color", () => {
    render(<Paragraph color="color-text-subtle">text</Paragraph>);
    const el = screen.getByText("text");
    expect(el.style.getPropertyValue("--paragraph-color")).toBe(
      "var(--color-text-subtle)",
    );
  });

  it("passes axe accessibility check", async () => {
    const { container } = render(<Paragraph>Body text content</Paragraph>);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

describe("Paragraph with fixed-width letters", () => {
  it("uses the fixed-width font only when asked", () => {
    const { rerender } = render(<Paragraph className="mine">$11,111</Paragraph>);
    expect(screen.getByText("$11,111")).not.toHaveClass("superui-paragraph--mono");
    rerender(<Paragraph isMono className="mine">$11,111</Paragraph>);
    const text = screen.getByText("$11,111");
    expect(text).toHaveClass("superui-paragraph", "superui-paragraph--mono", "mine");
    expect(text).not.toHaveAttribute("ismono");
    const resolve = createStyleResolver(["Paragraph/Paragraph.css"]);
    expect(resolve(text, "font-family")).toBe("var(--typography-family-code)");
  });
});
