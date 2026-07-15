const { expect, test } = require('@playwright/test');
const {
  SAVE_KEY,
  hasChineseProductTitle,
  preparePage,
  requireFeature
} = require('./helpers');

test('首页加载完成且没有脚本或控制台错误', async ({ page }) => {
  const errors = await preparePage(page);
  await page.waitForTimeout(300);
  expect(errors).toEqual([]);
});

test('显示中文产品标题和当前时代标题', async ({ page }) => {
  await preparePage(page);
  const available = await hasChineseProductTitle(page);
  requireFeature(available, '页面标题应为“甄嬛公司”，并显示甄嬛或碎玉轩时代标题');

  await expect(page).toHaveTitle(/甄嬛公司/);
  const visibleTitle = page.locator('[data-game-title], .page-title, #companyName, h1')
    .filter({ hasText: /甄嬛|碎玉轩/ })
    .first();
  await expect(visibleTitle).toBeVisible();
});

test('疆域模块挂载，并按宫廷到地球的顺序声明地区', async ({ page }) => {
  await preparePage(page);

  const result = await page.evaluate(() => {
    const progression = window.Game && window.Game.progression;
    const mount = document.querySelector(
      '[data-progression-root], #progressionMount, #progressionRoot, #progression-root, #territory, #regions'
    );
    if (!progression || !mount) return { available: false, names: [] };

    const progressionData = window.Game && window.Game.progressionData;
    const catalog = progression.regions ||
      (progression.data && progression.data.regions) ||
      (progressionData && progressionData.regions) || {};
    const sources = [
      progression.regionOrder,
      progression.regions,
      progression.data && progression.data.regions,
      progression.config && progression.config.regions,
      progressionData && progressionData.regionOrder,
      progressionData && progressionData.regions
    ];
    let regions = sources.find((source) => source && (Array.isArray(source) || typeof source === 'object'));
    if (regions && !Array.isArray(regions)) regions = Object.values(regions);

    let names = Array.isArray(regions) ? regions.map((region) => {
      if (typeof region === 'string') {
        return catalog[region] ? catalog[region].name : region;
      }
      return region.name || region.title || region.label || region.id || '';
    }) : [];

    if (!names.length) {
      names = Array.from(mount.querySelectorAll('[data-region-id], [data-region]'))
        .map((element) => element.textContent.trim());
    }

    return { available: true, names };
  });

  requireFeature(result.available, 'Game.progression 与疆域挂载节点必须存在');

  const expected = [
    '碎玉轩',
    '翊坤宫',
    '景仁宫',
    '京城',
    '大清疆域',
    '欧亚工业圈',
    '地球联合帝国',
    '地球皇家航天中心'
  ];
  const normalized = result.names.join('|');
  const positions = expected.map((name) => normalized.indexOf(name));

  expect(positions, `地区数据缺失；当前顺序：${normalized}`).not.toContain(-1);
  expect(positions).toEqual([...positions].sort((left, right) => left - right));
});

test('只写入甄嬛公司 v1 存档键', async ({ page }) => {
  await preparePage(page);

  const storage = await page.evaluate((saveKey) => {
    if (!window.Game || typeof window.Game.save !== 'function') {
      return { available: false, value: null, legacyValue: null };
    }
    window.Game.save();
    return {
      available: localStorage.getItem(saveKey) !== null,
      value: localStorage.getItem(saveKey),
      legacyValue: localStorage.getItem('save')
    };
  }, SAVE_KEY);

  requireFeature(storage.available, `存档必须写入 ${SAVE_KEY}`);
  expect(storage.value).not.toBeNull();
  expect(storage.legacyValue).toBeNull();
});

test('导入时拒绝 Space Company 身份的旧存档', async ({ page }) => {
  await preparePage(page);

  const initial = await page.evaluate((saveKey) => {
    if (!window.Game || typeof window.Game.save !== 'function') return null;
    window.Game.save();
    return localStorage.getItem(saveKey);
  }, SAVE_KEY);
  requireFeature(initial !== null, '新版存档实现必须可用于导入身份校验测试');

  const importField = page.locator('#impexpField, [data-save-import]').first();
  requireFeature(await importField.count() > 0, '导入文本框必须存在');

  const legacySave = await page.evaluate(() => {
    const payload = JSON.stringify({
      product: 'SpaceCompany',
      version: '0.4.3',
      lastFixedUpdate: Date.now()
    });
    return window.LZString ? window.LZString.compressToBase64(payload) : payload;
  });
  await importField.fill(legacySave);

  await page.evaluate(() => {
    if (window.Game && typeof window.Game.import === 'function') window.Game.import();
  }).catch(() => undefined);
  await page.waitForTimeout(250);

  const afterImport = await page.evaluate((saveKey) => ({
    current: localStorage.getItem(saveKey),
    legacy: localStorage.getItem('save')
  }), SAVE_KEY);
  expect(afterImport.current).toBe(initial);
  expect(afterImport.legacy).toBeNull();
});

for (const viewport of [
  { name: '桌面端', width: 1440, height: 900 },
  { name: '移动端', width: 390, height: 844 }
]) {
  test(`${viewport.name}视口无横向溢出且主导航可操作`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await preparePage(page);
    const available = await hasChineseProductTitle(page);
    requireFeature(available, '新版中文界面必须落地后再执行响应式契约');

    const layout = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth
    }));
    expect(layout.scrollWidth).toBeLessThanOrEqual(layout.clientWidth + 1);

    const navigation = page.locator('[data-main-navigation], #tabList, nav').first();
    await expect(navigation).toBeVisible();
    const firstAction = navigation.locator('a:visible, button:visible').first();
    await expect(firstAction).toBeVisible();
    const box = await firstAction.boundingBox();
    expect(box).not.toBeNull();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 1);
  });
}
