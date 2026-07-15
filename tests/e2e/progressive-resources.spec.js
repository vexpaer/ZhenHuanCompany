const { expect, test } = require('@playwright/test');
const { preparePage } = require('./helpers');

function resourceEntry(page, id) {
  return page.locator(
    `[data-resource-sidebar] [data-resource-select="${id}"], ` +
    `[data-resource-sidebar] [data-resource-id="${id}"]`
  ).first();
}

async function openFreshResourceView(page, viewport) {
  if (viewport) await page.setViewportSize(viewport);
  await preparePage(page);
  await expect(page.locator('[data-resource-sidebar]')).toBeVisible();
  await expect(page.locator('[data-resource-detail]')).toBeVisible();
}

test('新时间线所有物资从零开始，侧栏初始恰好显示银两、珠宝和木料', async ({ page }) => {
  await openFreshResourceView(page);

  const inventory = await page.evaluate(() => Object.values(window.Game.resources.entries).map((resource) => ({
    id: resource.id,
    amount: resource.current,
    unlocked: resource.unlocked
  })));

  expect(inventory.length).toBeGreaterThan(0);
  expect(inventory.filter((resource) => resource.amount !== 0)).toEqual([]);
  const visibleEntries = page.locator('[data-resource-sidebar] [data-resource-select]:visible');
  await expect(visibleEntries).toHaveCount(3);
  const visibleIds = await visibleEntries.evaluateAll((elements) => (
    elements.map((element) => element.getAttribute('data-resource-select')).sort()
  ));
  expect(visibleIds).toEqual(['jewelry', 'palaceWood', 'silverTael']);
  await expect(resourceEntry(page, 'silverTael')).toContainText('银两');
  await expect(resourceEntry(page, 'jewelry')).toContainText('珠宝');
  await expect(resourceEntry(page, 'palaceWood')).toContainText('木料');
  await expect(resourceEntry(page, 'science')).not.toBeVisible();
});

test('物资界面只使用世界观内文案，不显示开发对照说明', async ({ page }) => {
  await openFreshResourceView(page);

  const text = await page.locator('#tab-resources').innerText();
  expect(text).not.toMatch(/太空公司|Space Company|原版|上游|重制|总目录|左侧|右侧|点击按钮/i);
  expect(text).toContain('亲自核验一批物资入库');
  expect(text).toContain('库务扩建');
});

test('库存数量不会自然解锁新物资', async ({ page }) => {
  await openFreshResourceView(page);
  const result = await page.evaluate(() => {
    const game = window.Game;
    const before = Object.values(game.resources.entries)
      .filter((resource) => resource.unlocked)
      .map((resource) => resource.id)
      .sort();
    const locked = Object.values(game.resources.entries).find((resource) => !resource.unlocked);

    ['silverTael', 'jewelry', 'palaceWood'].forEach((id) => game.resources.add(id, 1e9));
    if (locked) game.resources.add(locked.id, 1e9);

    const after = Object.values(game.resources.entries)
      .filter((resource) => resource.unlocked)
      .map((resource) => resource.id)
      .sort();
    return {
      before,
      after,
      lockedId: locked && locked.id,
      discoveries: game.content.resourceDiscoveries || []
    };
  });

  expect(result.after).toEqual(result.before);
  expect(result.discoveries).toEqual([]);
  if (result.lockedId) await expect(resourceEntry(page, result.lockedId)).not.toBeVisible();
});

test('点击左侧资源后右侧详情同步为该资源', async ({ page }) => {
  await openFreshResourceView(page);
  const woodEntry = resourceEntry(page, 'palaceWood');
  await expect(woodEntry).toBeVisible();
  await woodEntry.click();

  const detail = page.locator('[data-resource-detail]');
  await expect(detail).toContainText('木料');
  await expect(detail.locator('h1, h2, h3, h4').first()).toContainText('木料');
});

test('桌面端资源侧栏位于详情面板左侧', async ({ page }) => {
  await openFreshResourceView(page, { width: 1440, height: 900 });

  const sidebarBox = await page.locator('[data-resource-sidebar]').boundingBox();
  const detailBox = await page.locator('[data-resource-detail]').boundingBox();

  expect(sidebarBox).not.toBeNull();
  expect(detailBox).not.toBeNull();
  expect(sidebarBox.width).toBeGreaterThan(0);
  expect(detailBox.width).toBeGreaterThan(0);
  expect(sidebarBox.x + sidebarBox.width).toBeLessThanOrEqual(detailBox.x + 1);
});

test('移动端资源逐步展开后仍无横向溢出', async ({ page }) => {
  const viewport = { width: 390, height: 844 };
  await openFreshResourceView(page, viewport);
  await expect(page.locator('[data-resource-sidebar] [data-resource-select]:visible')).toHaveCount(3);

  const layout = await page.evaluate(() => ({
    documentClientWidth: document.documentElement.clientWidth,
    documentScrollWidth: document.documentElement.scrollWidth,
    bodyScrollWidth: document.body.scrollWidth
  }));

  expect(layout.documentScrollWidth).toBeLessThanOrEqual(layout.documentClientWidth + 1);
  expect(layout.bodyScrollWidth).toBeLessThanOrEqual(viewport.width + 1);

  for (const selector of ['[data-resource-sidebar]', '[data-resource-detail]']) {
    const box = await page.locator(selector).boundingBox();
    expect(box).not.toBeNull();
    expect(box.x).toBeGreaterThanOrEqual(-1);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 1);
  }
});
