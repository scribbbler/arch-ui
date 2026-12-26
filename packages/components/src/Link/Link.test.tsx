import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { axe } from "vitest-axe";
import { Link } from "./Link";

describe("Link", () => {
  it("renders without crashing", () => {
    render(<Link href="https://example.com">Visit example</Link>);
    expect(screen.getByText("Visit example")).toBeInTheDocument();
  });

  it("renders an anchor element", () => {
    render(<Link href="https://example.com">Visit example</Link>);
    expect(screen.getByRole("link", { name: "Visit example" })).toBeInTheDocument();
  });

  it("sets the href attribute", () => {
    render(<Link href="https://example.com">Visit example</Link>);
    expect(screen.getByRole("link", { name: "Visit example" })).toHaveAttribute(
      "href",
      "https://example.com",
    );
  });

  it("applies superui-link class", () => {
    render(<Link href="#">Link</Link>);
    expect(screen.getByRole("link", { name: "Link" })).toHaveClass("superui-link");
  });

  it("applies superui-link--default class by default", () => {
    render(<Link href="#">Link</Link>);
    expect(screen.getByRole("link", { name: "Link" })).toHaveClass(
      "superui-link--default",
    );
  });

  it("applies superui-link--subtle class for subtle variant", () => {
    render(
      <Link href="#" variant="subtle">
        Link
      </Link>,
    );
    expect(screen.getByRole("link", { name: "Link" })).toHaveClass(
      "superui-link--subtle",
    );
  });

  it("applies superui-link--inverse class for inverse variant", () => {
    render(
      <Link href="#" variant="inverse">
        Link
      </Link>,
    );
    expect(screen.getByRole("link", { name: "Link" })).toHaveClass(
      "superui-link--inverse",
    );
  });

  it("applies additional className", () => {
    render(
      <Link href="#" className="custom">
        Link
      </Link>,
    );
    expect(screen.getByRole("link")).toHaveClass("superui-link", "custom");
  });

  it("does not render external icon when external is false", () => {
    render(<Link href="#">Link</Link>);
    expect(document.querySelector(".superui-link__external-icon")).toBeNull();
  });

  it("renders external icon when external is true", () => {
    render(
      <Link href="#" external>
        Visit docs
      </Link>,
    );
    expect(document.querySelector(".superui-link__external-icon")).not.toBeNull();
  });

  it("external icon is aria-hidden", () => {
    render(
      <Link href="#" external>
        Visit docs
      </Link>,
    );
    const icon = document.querySelector(".superui-link__external-icon");
    expect(icon).toHaveAttribute("aria-hidden", "true");
  });

  it("says that it opens in a new tab after its own aria-label", () => {
    render(
      <Link href="#" external target="_blank" aria-label="Visit documentation">
        Docs
      </Link>,
    );
    expect(screen.getByRole("link")).toHaveAccessibleName(
      "Visit documentation (opens in new tab)",
    );
  });

  it("says that it opens in a new tab after its text", () => {
    render(
      <Link href="#" external target="_blank">
        Visit documentation
      </Link>,
    );
    expect(screen.getByRole("link")).toHaveAccessibleName(
      "Visit documentation (opens in new tab)",
    );
  });

  it("says so in the description when the content is more than text", () => {
    render(
      <Link href="#" external target="_blank">
        <span>Complex children</span>
      </Link>,
    );
    expect(screen.getByRole("link")).toHaveAttribute("aria-description", "(opens in new tab)");
  });

  it.each([undefined, "_self"])("doesn't promise a new tab with target %s", (target) => {
    render(
      <>
        <Link href="#" external target={target}>
          Visit documentation
        </Link>
        <Link href="#" external target={target} aria-label="Read the guide">
          Guide
        </Link>
        <Link href="#" external target={target}>
          <span>Complex children</span>
        </Link>
      </>,
    );
    const links = screen.getAllByRole("link");
    expect(links[0]).toHaveAccessibleName("Visit documentation");
    expect(links[1]).toHaveAccessibleName("Read the guide");
    links.forEach((link) => expect(link).not.toHaveAttribute("aria-description"));
  });

  it("takes the words for a new tab from labels", () => {
    render(
      <>
        <Link href="#" external target="_blank" labels={{ opensInNewTab: "(nouvel onglet)" }}>
          Voir le guide
        </Link>
        <Link href="#" external target="_blank" labels={{ opensInNewTab: "(nouvel onglet)" }}>
          <span>Voir le guide</span>
        </Link>
      </>,
    );
    const [plain, rich] = screen.getAllByRole("link");
    expect(plain).toHaveAccessibleName("Voir le guide (nouvel onglet)");
    expect(plain).not.toHaveAttribute("labels");
    expect(rich).toHaveAttribute("aria-description", "(nouvel onglet)");
  });

  it("does not set aria-description for non-external links", () => {
    render(<Link href="#">Normal link</Link>);
    expect(screen.getByRole("link")).not.toHaveAttribute("aria-description");
  });

  it("passes through standard anchor props", () => {
    render(
      <Link href="https://example.com" target="_blank" rel="noopener noreferrer">
        External
      </Link>,
    );
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("does NOT auto-set target='_blank' when external is true", () => {
    render(
      <Link href="#" external>
        Visit docs
      </Link>,
    );
    expect(screen.getByRole("link")).not.toHaveAttribute("target");
  });

  it("forwards ref to the anchor element", () => {
    let capturedRef: HTMLAnchorElement | null = null;
    render(
      <Link href="#" ref={(el) => { capturedRef = el; }}>
        Link
      </Link>,
    );
    expect(capturedRef).not.toBeNull();
    expect((capturedRef as HTMLAnchorElement | null)?.tagName).toBe("A");
  });

  it("passes axe accessibility check for default link", async () => {
    const { container } = render(
      <Link href="https://example.com">Visit example</Link>,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("passes axe accessibility check for external link", async () => {
    const { container } = render(
      <Link href="https://example.com" external target="_blank">
        Visit documentation
      </Link>,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("passes axe accessibility check for external link with explicit aria-label", async () => {
    const { container } = render(
      <Link
        href="https://example.com"
        external
        target="_blank"
        aria-label="Open external documentation"
      >
        Docs
      </Link>,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("passes axe accessibility check for subtle variant", async () => {
    const { container } = render(
      <Link href="#" variant="subtle">
        Subtle link
      </Link>,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("passes axe accessibility check for inverse variant", async () => {
    const { container } = render(
      <div style={{ background: "#000" }}>
        <Link href="#" variant="inverse">
          Inverse link
        </Link>
      </div>,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

describe("Link — the link of a router", () => {
  it("draws it, with everything a plain link gets", () => {
    const RouterLink = (props: React.ComponentProps<"a">) => <a data-router {...props} />;
    render(<Link href="/classes" linkComponent={RouterLink} external target="_blank" rel="noopener">Classes</Link>);
    const link = screen.getByRole("link", { name: "Classes (opens in new tab)" });
    expect(link).toHaveAttribute("data-router");
    expect(link).toHaveAttribute("href", "/classes");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveClass("superui-link--default");
  });
});
