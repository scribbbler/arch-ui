import data from '@generated/super-ui-site/default/home.json';

/** What the homepage says about Super UI. The build counts it (see site/home-data.js). */
interface HomeData {
  /** How many components have a page. */
  components: number;
  icons: number;
}

export const homeData = data as HomeData;
