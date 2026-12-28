/**
 * Takes the three pictures on /examples/ again, from the examples themselves. Run it when an
 * example looks different: build the site, serve it, and pass the address.
 *
 *   node apps/docs/site/example-pictures.mjs http://localhost:3000
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

/* Playwright belongs to Storybook, which also tests with it. */
const HERE = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(path.join(HERE, '../../storybook/package.json'))('@playwright/test');

const FOLDER = path.join(HERE, '../static/img/examples');
const SIZE = { width: 1280, height: 800 };
const PHONE = { width: 390, height: 720 };
const address = process.argv[2]?.replace(/\/$/, '');
if (!address) throw new Error('Which site? node apps/docs/site/example-pictures.mjs http://localhost:3000');

const browser = await chromium.launch();

async function shoot(route, viewport) {
  const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
  await page.goto(`${address}/examples/${route}`, { waitUntil: 'load' });
  await page.waitForTimeout(1000);
  const picture = await page.screenshot();
  await page.close();
  return `data:image/png;base64,${picture.toString('base64')}`;
}

/** Puts pictures next to each other on a plain background, and saves them as a small WebP. */
async function save(name, pictures, look) {
  const page = await browser.newPage();
  const data = await page.evaluate(
    async ([sources, size, { background, corner }]) => {
      const canvas = Object.assign(document.createElement('canvas'), size);
      const context = canvas.getContext('2d');
      context.fillStyle = background;
      context.fillRect(0, 0, size.width, size.height);
      const images = await Promise.all(sources.map((src) => Object.assign(new Image(), { src })).map((image) => image.decode().then(() => image)));
      const wide = images.reduce((sum, image) => sum + image.width, 0);
      const space = (size.width - wide) / (images.length + 1);
      let left = space;
      for (const image of images) {
        const top = (size.height - image.height) / 2;
        context.save();
        context.beginPath();
        context.roundRect(left, top, image.width, image.height, corner);
        context.clip();
        context.drawImage(image, left, top);
        context.restore();
        left += image.width + space;
      }
      return canvas.toDataURL('image/webp', 0.82);
    },
    [pictures, SIZE, look],
  );
  await page.close();
  fs.mkdirSync(FOLDER, { recursive: true });
  fs.writeFileSync(path.join(FOLDER, `${name}.webp`), Buffer.from(data.split(',')[1], 'base64'));
}

const plain = { background: 'white', corner: 0 };
await save('website', [await shoot('website/app/', SIZE)], plain);
await save('dashboard', [await shoot('dashboard/app/', SIZE)], plain);
const phones = [];
for (const screen of ['', 'map', 'messages']) phones.push(await shoot(`mobile-app/app/#/${screen}`, PHONE));
await save('mobile-app', phones, { background: 'gainsboro', corner: 24 });

await browser.close();
