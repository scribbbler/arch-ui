import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { axe } from "vitest-axe";
import { createStyleResolver } from "../test-utils/cascade";
import { Display } from "./Display";

describe("Display", () => {
  it("renders without crashing", () => {
    render(<Display>Hero text</Display>);
    expect(screen.getByText("Hero text")).toBeInTheDocument();
  });

  it("renders as p by default", () => {
    render(<Display>text</Display>);
    expect(screen.getByText("text").tagName).toBe("P");
  });

  it("renders as a different element via as prop", () => {
    render(<Display as="span">text</Display>);
    expect(screen.getByText("text").tagName).toBe("SPAN");
  });

  it("applies default size CSS variables", () => {
    render(<Display>text</Display>);
    const el = screen.getByText("text");
    expect(el.style.getPropertyValue("--display-font-size")).toBe(
      "var(--typography-scale-display-large-font-size)",
    );
  });

  it.each(["large", "medium", "small", "xsmall"] as const)(
    "applies size=%s",
    (size) => {
      render(<Display size={size}>text</Display>);
      const el = screen.getByText("text");
      expect(el.style.getPropertyValue("--display-font-size")).toContain(size);
    },
  );

  it.each(["large", "medium", "small", "xsmall"] as const)(
    "applies font-weight from scale token for size=%s",
    (size) => {
      render(<Display size={size}>text</Display>);
      const el = screen.getByText("text");
      expect(el.style.getPropertyValue("--display-font-weight")).toBe(
        `var(--typography-scale-display-${size}-font-weight)`,
      );
    },
  );

  it("applies custom color", () => {
    render(<Display color="color-text-inverse">text</Display>);
    const el = screen.getByText("text");
    expect(el.style.getPropertyValue("--display-color")).toBe("var(--color-text-inverse)");
  });

  it("passes axe accessibility check", async () => {
    const { container } = render(<Display>Display text</Display>);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

describe("Display with fixed-width letters", () => {
  it("uses the fixed-width font only when asked", () => {
    const { rerender } = render(<Display className="mine">$11,111</Display>);
    expect(screen.getByText("$11,111")).not.toHaveClass("superui-display--mono");
    rerender(<Display isMono className="mine">$11,111</Display>);
    const text = screen.getByText("$11,111");
    expect(text).toHaveClass("superui-display", "superui-display--mono", "mine");
    expect(text).not.toHaveAttribute("ismono");
    const resolve = createStyleResolver(["Display/Display.css"]);
    expect(resolve(text, "font-family")).toBe("var(--typography-family-code)");
  });
});
