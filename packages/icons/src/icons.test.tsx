import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ArrowBackIcon } from "../dist/icons/ArrowBackIcon.js";
import { FavoriteIcon } from "../dist/icons/FavoriteIcon.js";
import { HeartOutlineIcon } from "../dist/icons/HeartOutlineIcon.js";
import { SearchIcon } from "../dist/icons/SearchIcon.js";
import { SortAscendingIcon } from "../dist/icons/SortAscendingIcon.js";
import { SortDescendingIcon } from "../dist/icons/SortDescendingIcon.js";

const root = resolve(import.meta.dirname, "..");
const read = (file: string) => readFileSync(resolve(root, file), "utf-8");
const drawing = (container: HTMLElement) =>
  container.querySelector("path")?.getAttribute("d");

interface CatalogueEntry {
  name: string;
  symbol: string;
  sameFilled?: true;
  aliases?: string[];
}
const catalogue = JSON.parse(read("dist/catalogue.json")) as CatalogueEntry[];

describe("icons", () => {
  it("shows the outlined drawing by default and the filled one on request", () => {
    const outlined = drawing(render(<FavoriteIcon />).container);
    const filled = drawing(render(<FavoriteIcon filled />).container);
    expect(outlined).toBeTruthy();
    expect(filled).toBeTruthy();
    expect(filled).not.toBe(outlined);
  });

  it("keeps its only drawing when both versions are identical", () => {
    const outlined = drawing(render(<SearchIcon />).container);
    expect(drawing(render(<SearchIcon filled />).container)).toBe(outlined);
  });

  it("does not pass `filled` to the DOM", () => {
    const { container } = render(<FavoriteIcon filled />);
    expect(container.querySelector("svg")).not.toHaveProperty(
      "attributes.filled",
    );
  });

  it("uses currentColor and the size prop", () => {
    const svg = render(<FavoriteIcon size={16} />).container.querySelector(
      "svg",
    );
    expect(svg?.getAttribute("fill")).toBe("currentColor");
    expect(svg?.getAttribute("width")).toBe("16");
  });

  it("is hidden from assistive technology unless it has a label", () => {
    const decorative = render(<FavoriteIcon />).container.querySelector("svg");
    expect(decorative?.getAttribute("aria-hidden")).toBe("true");

    const labelled = render(<FavoriteIcon aria-label="Saved" />);
    expect(labelled.getByRole("img", { name: "Saved" })).toBeTruthy();
  });

  it("mirrors directional icons only", () => {
    const back = render(<ArrowBackIcon />).container.querySelector("svg");
    const heart = render(<FavoriteIcon />).container.querySelector("svg");
    expect(back?.classList.contains("superui-icon--rtl")).toBe(true);
    expect(heart?.classList.contains("superui-icon--rtl")).toBe(false);
  });

  it("keeps the names used before Material Symbols", () => {
    expect(HeartOutlineIcon).toBe(FavoriteIcon);
  });

  it("keeps the two earlier sort icons different from each other", () => {
    expect(SortAscendingIcon).not.toBe(SortDescendingIcon);
  });
});

describe("package", () => {
  // Reads the file instead of importing it: loading 4,000 modules one by one is slow.
  it("exports every icon and legacy name from the barrel", () => {
    const barrel = read("dist/index.js");
    const names = catalogue.flatMap(({ name, aliases = [] }) => [
      name,
      ...aliases,
    ]);
    expect(names.length).toBeGreaterThan(4000);
    expect(
      names.filter((name) => !barrel.includes(`export { ${name} } from`)),
    ).toEqual([]);
  });

  it("exports components with valid names", () => {
    expect(
      catalogue.filter(({ name }) => !/^(_\d|[A-Z])\w*Icon$/.test(name)),
    ).toEqual([]);
  });

  it("installs nothing for the people who use it", () => {
    const manifest = JSON.parse(read("package.json")) as Record<
      string,
      object | undefined
    >;
    expect(manifest.dependencies).toBeUndefined();
    expect(Object.keys(manifest.peerDependencies ?? {})).toEqual(["react"]);
  });

  it("ships the licence that Material Symbols requires", () => {
    const { files } = JSON.parse(read("package.json")) as { files: string[] };
    expect(files).toEqual(
      expect.arrayContaining([
        "LICENSE",
        "LICENSE-APACHE-2.0",
        "THIRD_PARTY_NOTICES.md",
      ]),
    );
    expect(read("LICENSE")).toContain("MIT License");
    expect(read("LICENSE-APACHE-2.0")).toContain("Apache License");
    expect(read("THIRD_PARTY_NOTICES.md")).toContain(
      "Material Symbols by Google",
    );
  });
});
