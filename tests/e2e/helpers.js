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
    await page.addInitScript(() => {
      const marker = '__zhenhuanE2EStoragePrepared';
      if (sessionStorage.getItem(marker)) return;
      localStorage.clear();
      sessionStorage.setItem(marker, '1');
    });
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
  await page.waitForFunction(() => (
    window.Game &&
    typeof window.Game.getState === 'function' &&
    window.Game.getState() &&
    document.querySelector('#appShell:not([hidden])')
  ), null, { timeout: 10_000 });

  const game = page.locator('#game');
  if (await game.count()) {
    await expect(game).toBeVisible({ timeout: 10_000 });
  }

  if (options.dismissStory !== false) {
    await dismissStoryDialog(page);
  }

  return errors;
}

async function dismissStoryDialog(page) {
  const modal = page.locator('#storyModal');
  if (await modal.count() === 0 || !await modal.isVisible()) return false;

  let guard = 0;
  while (await modal.isVisible() && guard < 30) {
    const storyId = await modal.getAttribute('data-story-id');
    await modal.locator('[data-close-story]').click();
    await expect.poll(async () => (
      await modal.isVisible() ? await modal.getAttribute('data-story-id') : null
    ), { timeout: 2_000 }).not.toBe(storyId);
    guard += 1;
  }
  await expect(modal).toBeHidden({ timeout: 2_000 });
  return true;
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
  dismissStoryDialog,
  hasChineseProductTitle,
  preparePage,
  requireFeature
};
