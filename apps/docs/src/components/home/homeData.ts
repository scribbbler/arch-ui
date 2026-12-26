import data from '@generated/super-ui-site/default/home.json';

/** What the homepage says about Super UI. The build counts it (see site/home-data.js). */
interface HomeData {
  /** How many components have a page. */
  components: number;
  /** How many of them have an automatic accessibility test. */
  tested: number;
  icons: number;
  patterns: { title: string; url: string }[];
  corner: {
    semantic: string;
    /** The primitive token that the semantic one points to. */
    start: string;
    primitives: { name: string; value: string }[];
    /** The component tokens that point to the semantic one. */
    followers: string[];
  };
  contrast: { label: string; text: string; background: string; ratio: number }[];
}

export const homeData = data as HomeData;
