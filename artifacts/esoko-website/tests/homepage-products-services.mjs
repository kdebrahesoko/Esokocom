import assert from 'node:assert/strict';
import { launchBrowser } from './browser.mjs';

const baseUrl = process.env.PLAYWRIGHT_BASE_URL;
if (!baseUrl) throw new Error('PLAYWRIGHT_BASE_URL must point to the running website');

const products = [
  ['Insyt & Survey', 'https://insyt-survey.esoko.com/'],
  ['Push Messaging', 'https://push.esoko.com/'],
  ['E Content', 'https://content-web.esoko.com/'],
  ['Esoko Marketplace', 'https://marketplace.esoko.com/'],
];
const services = [
  ['Deployments', '/solutions/deployments'],
  ['Software Development', '/products-services'],
  ['Messaging Services', '/solutions/messaging'],
  ['Content Services', '/solutions/content'],
];
const browser = await launchBrowser();
try {
  for (const width of [360, 768, 1024, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(baseUrl);
    const section = page.getByRole('region', { name: 'Products & Services', exact: true });
    await section.scrollIntoViewIfNeeded();
    await section.getByRole('heading', { name: 'Products & Services', exact: true }).waitFor();
    assert.equal(await section.getByRole('article').count(), 8);
    for (const [name, href] of products) {
      const card = section.getByRole('article').filter({ has: page.getByRole('heading', { name, exact: true }) });
      const link = card.getByRole('link', { name: `Launch ${name} — opens in a new tab`, exact: true });
      assert.equal(await link.getAttribute('href'), href);
      assert.equal(await link.getAttribute('target'), '_blank');
      assert.equal(await link.getAttribute('rel'), 'noopener noreferrer');
    }
    for (const [name, href] of services) {
      const link = section.getByRole('link', { name: `Explore ${name}`, exact: true });
      assert.equal(await link.getAttribute('href'), href);
      await link.click();
      await page.waitForURL(new URL(href, baseUrl).href);
      assert.equal(await page.getByText('Solution not found', { exact: true }).count(), 0);
      await page.locator('h1').waitFor();
      await page.goto(baseUrl);
    }
    const cta = section.getByRole('link', { name: 'View All Products & Services', exact: true });
    await cta.scrollIntoViewIfNeeded();
    // Check this section independently of any existing overflow elsewhere on the homepage.
    assert.equal(await section.evaluate(el => el.scrollWidth > el.clientWidth), false);
    for (const link of await section.getByRole('link').all()) {
      const box = await link.boundingBox();
      assert.ok(box && box.x >= 0 && box.x + box.width <= width, 'Link must fit the viewport');
      assert.ok(box.height >= 44, 'Link must have a touch-friendly target');
    }
    await cta.focus();
    await page.keyboard.press('Enter');
    await page.waitForURL(new URL('/products-services', baseUrl).href);
    await page.getByRole('heading', { level: 1, name: 'Products & Services' }).waitFor();
    await page.reload();
    await page.getByRole('heading', { level: 1, name: 'Products & Services' }).waitFor();
    assert.deepEqual(errors, []);
    await page.close();
    console.log(`Homepage products and services passed at ${width}px`);
  }
} finally {
  await browser.close();
}
