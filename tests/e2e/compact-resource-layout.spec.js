const { expect, test } = require('@playwright/test');
const { preparePage } = require('./helpers');

async function unlockStorageWithPublicApi(page) {
  const result = await page.evaluate(() => {
    const game = window.Game;
    const entry = Object.entries(game.content.techs).find(([, tech]) => tech.unlockStorage === true);
    if (!entry) return { ok: false, reason: 'missing_storage_tech' };

    const [id, tech] = entry;
    Object.entries(tech.cost || {}).forEach(([resourceId, amount]) => {
      game.resources.add(resourceId, amount);
    });
    const outcome = game.researchTech(id);
    game.ui.render();
    return { id, ...outcome };
  });

  expect(result, '仓储科技应能通过公开游戏接口研究').toMatchObject({ ok: true });
  return result.id;
}

test('帝国总库把大号每秒速率放在物资名称右侧', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await preparePage(page);

  const summary = page.locator('[data-resource-summary="silverTael"]');
  const name = summary.locator('.resource-nav-name');
  const rate = summary.locator('.resource-nav-rate');
  await expect(summary).toBeVisible();
  await expect(rate).toHaveText('+0／秒');

  const layout = await summary.evaluate((element) => {
    const nameElement = element.querySelector('.resource-nav-name');
    const rateElement = element.querySelector('.resource-nav-rate');
    const nameRect = nameElement.getBoundingClientRect();
    const rateRect = rateElement.getBoundingClientRect();
    return {
      nameRight: nameRect.right,
      nameCenterY: nameRect.top + nameRect.height / 2,
      nameFontSize: parseFloat(getComputedStyle(nameElement).fontSize),
      rateLeft: rateRect.left,
      rateCenterY: rateRect.top + rateRect.height / 2,
      rateFontSize: parseFloat(getComputedStyle(rateElement).fontSize)
    };
  });

  expect(layout.rateLeft).toBeGreaterThanOrEqual(layout.nameRight);
  expect(Math.abs(layout.rateCenterY - layout.nameCenterY)).toBeLessThanOrEqual(3);
  expect(layout.rateFontSize).toBeGreaterThanOrEqual(layout.nameFontSize);
});

test('资源名称行同时显示每秒变化与生产设施，不再显示单次采办指标', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await preparePage(page);

  const detail = page.locator('[data-resource-detail]');
  const titleRow = detail.locator('.resource-detail-hero').first();
  await expect(titleRow).toBeVisible();
  await expect(titleRow).toContainText('每秒变化');
  await expect(titleRow).toContainText('生产设施');
  await expect(titleRow.locator('[data-resource-rate="silverTael"]')).toBeVisible();
  await expect(titleRow.locator('[data-resource-facility-count]')).toBeVisible();
  await expect(page.locator('#tab-resources')).not.toContainText('单次采办');
});

test('桌面端物资加一与仓储扩建位于同一操作行', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await preparePage(page);
  await unlockStorageWithPublicApi(page);

  const detail = page.locator('[data-resource-detail-id="silverTael"]');
  const actions = detail.locator('[data-resource-actions]').first();
  const gather = actions.locator('[data-gather="silverTael"]');
  const upgrade = actions.locator('[data-upgrade-storage="silverTael"]');

  await expect(actions).toBeVisible();
  await expect(gather).toBeVisible();
  await expect(gather).toContainText('+1');
  await expect(upgrade).toBeVisible();

  const [actionsBox, gatherBox, upgradeBox] = await Promise.all([
    actions.boundingBox(),
    gather.boundingBox(),
    upgrade.boundingBox()
  ]);
  expect(actionsBox).not.toBeNull();
  expect(gatherBox).not.toBeNull();
  expect(upgradeBox).not.toBeNull();

  const gatherCenterY = gatherBox.y + gatherBox.height / 2;
  const upgradeCenterY = upgradeBox.y + upgradeBox.height / 2;
  expect(Math.abs(gatherCenterY - upgradeCenterY), '两个操作按钮的垂直中心应在同一行').toBeLessThanOrEqual(2);
  expect(gatherBox.x + gatherBox.width).toBeLessThanOrEqual(upgradeBox.x + 1);
  expect(gatherBox.x).toBeGreaterThanOrEqual(actionsBox.x - 1);
  expect(upgradeBox.x + upgradeBox.width).toBeLessThanOrEqual(actionsBox.x + actionsBox.width + 1);
});

test('研究仓储后在1440乘900首屏无需滚动即可看到第一台机器的建造按钮', async ({ page }) => {
  const viewport = { width: 1440, height: 900 };
  await page.setViewportSize(viewport);
  await preparePage(page);
  await unlockStorageWithPublicApi(page);
  await page.evaluate(() => window.scrollTo(0, 0));

  const firstFacility = page.locator('[data-resource-detail] [data-building-card]:visible').first();
  const buyButton = firstFacility.locator('[data-buy-building]');
  await expect(firstFacility).toBeVisible();
  await expect(buyButton).toBeVisible();

  const geometry = await buyButton.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return {
      top: rect.top,
      bottom: rect.bottom,
      viewportHeight: window.innerHeight,
      scrollY: window.scrollY
    };
  });
  expect(geometry.scrollY).toBe(0);
  expect(geometry.top).toBeGreaterThanOrEqual(0);
  expect(geometry.bottom).toBeLessThanOrEqual(geometry.viewportHeight);
});

test('每个已解锁主标签顶部只保留一句短介绍', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await preparePage(page);

  const unlockedTabs = await page.locator('[data-main-navigation] [data-tab]:visible').evaluateAll((buttons) => (
    buttons.map((button) => button.getAttribute('data-tab'))
  ));
  expect(unlockedTabs.length).toBeGreaterThan(0);

  for (const tabId of unlockedTabs) {
    await page.locator(`[data-main-navigation] [data-tab="${tabId}"]`).click();
    const heading = page.locator(`[data-tab-panel="${tabId}"] > .section-heading`).first();
    const introductionElement = heading.locator(':scope > .section-intro');
    await expect(heading, `${tabId} 顶部应有紧凑介绍`).toBeVisible();
    await expect(heading.locator('.eyebrow'), `${tabId} 顶部不应保留 eyebrow`).toHaveCount(0);
    await expect(introductionElement, `${tabId} 顶部只能有一个介绍元素`).toHaveCount(1);
    await expect(heading.locator(':scope > :not(.section-intro):not(.stat-pill)'), `${tabId} 顶部不应有第三层文案`).toHaveCount(0);
    await expect(introductionElement.locator('h1, h2, h3, p, .eyebrow'), `${tabId} 介绍内不应再嵌套文案层级`).toHaveCount(0);

    const introduction = (await introductionElement.innerText()).trim();
    const sentenceMarks = introduction.match(/[。！？]/g) || [];
    expect(introduction.length, `${tabId} 顶部介绍不能为空`).toBeGreaterThan(0);
    expect(introduction.length, `${tabId} 顶部介绍应保持简短`).toBeLessThanOrEqual(60);
    expect(sentenceMarks.length, `${tabId} 顶部只能有一句话`).toBeLessThanOrEqual(1);
  }
});

test('移动端紧凑资源操作区没有横向溢出', async ({ page }) => {
  const viewport = { width: 390, height: 844 };
  await page.setViewportSize(viewport);
  await preparePage(page);
  await unlockStorageWithPublicApi(page);

  const detail = page.locator('[data-resource-detail-id="silverTael"]');
  const actions = detail.locator('[data-resource-actions]').first();
  await expect(detail).toBeVisible();
  await expect(actions).toBeVisible();
  await expect(actions.locator('[data-gather="silverTael"]')).toBeVisible();
  await expect(actions.locator('[data-upgrade-storage="silverTael"]')).toBeVisible();

  const layout = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    documentScrollWidth: document.documentElement.scrollWidth,
    bodyScrollWidth: document.body.scrollWidth
  }));
  expect(layout.documentScrollWidth).toBeLessThanOrEqual(layout.clientWidth + 1);
  expect(layout.bodyScrollWidth).toBeLessThanOrEqual(viewport.width + 1);

  for (const locator of [detail, actions]) {
    const box = await locator.boundingBox();
    expect(box).not.toBeNull();
    expect(box.x).toBeGreaterThanOrEqual(-1);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 1);
  }
});
