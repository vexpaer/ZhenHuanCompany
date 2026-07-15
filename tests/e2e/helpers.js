const { expect, test } = require('@playwright/test');

const SAVE_KEY = 'zhenhuanCompany.save.v1';
const strictContract = process.env.ZHENHUAN_STRICT_CONTRACT === '1';

function requireFeature(available, description) {
  if (!available && !strictContract) {
    test.skip(true, `等待功能落地：${description}`);
  }
  expect(available, description).toBeTruthy();
}

async function preparePage(page, options = {}) {
  const errors = [];

  if (options.clearStorage !== false) {
    await page.addInitScript(() => localStorage.clear());
  }

  await page.route('**/*', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') {
      await route.continue();
      return;
    }

    const contentType = request.resourceType() === 'stylesheet'
      ? 'text/css; charset=utf-8'
      : 'text/javascript; charset=utf-8';
    await route.fulfill({ status: 200, contentType, body: '' });
  });

  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.Game && document.body, null, { timeout: 10_000 });

  const game = page.locator('#game');
  if (await game.count()) {
    await expect(game).toBeVisible({ timeout: 10_000 });
  }

  return errors;
}

async function hasChineseProductTitle(page) {
  return page.evaluate(() => {
    const selectors = ['[data-game-title]', '.page-title', '#companyName', 'h1'];
    return document.title.includes('甄嬛公司') && selectors.some((selector) => {
      const element = document.querySelector(selector);
      if (!element) return false;
      const style = getComputedStyle(element);
      const visible = style.display !== 'none' && style.visibility !== 'hidden';
      return visible && /甄嬛|碎玉轩/.test(element.textContent || '');
    });
  });
}

module.exports = {
  SAVE_KEY,
  hasChineseProductTitle,
  preparePage,
  requireFeature
};
