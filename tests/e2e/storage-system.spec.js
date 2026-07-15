const { expect, test } = require('@playwright/test');
const { preparePage } = require('./helpers');

const STARTING_RESOURCE_IDS = ['silverTael', 'jewelry', 'palaceWood'];

function navigationTab(page, id) {
  return page.locator(`[data-main-navigation] [data-tab="${id}"]`).first();
}

function storagePanel(page) {
  return page.locator('[data-storage-panel], [data-resource-storage]').first();
}

function storageUpgradeButton(page, resourceId) {
  return page.locator(
    `[data-upgrade-storage="${resourceId}"], ` +
    `[data-storage-upgrade="${resourceId}"]`
  ).first();
}

async function storageTech(page) {
  return page.evaluate(() => {
    const candidates = Object.entries(window.Game.content.techs).filter(([id, tech]) => (
      id === 'unlockStorage' ||
      tech.unlockStorage === true ||
      tech.unlockSystem === 'storage' ||
      tech.feature === 'storage' ||
      /仓储/.test(`${tech.name || ''}${tech.desc || ''}`)
    ));

    if (candidates.length !== 1) {
      return { candidateCount: candidates.length };
    }

    const [id, tech] = candidates[0];
    return {
      candidateCount: 1,
      id,
      name: tech.name,
      cost: tech.cost || {},
      available: window.Game.isTechAvailable(id),
      researched: Boolean(window.Game.getState().researchedTechs[id])
    };
  });
}

async function researchStorage(page) {
  const technology = await storageTech(page);
  expect(technology.candidateCount, '应当只有一项仓储解锁科技').toBe(1);

  await page.evaluate(({ id, cost }) => {
    Object.entries(cost).forEach(([resourceId, amount]) => {
      window.Game.resources.add(resourceId, amount);
    });
    window.Game.ui.render();
  }, technology);

  await navigationTab(page, 'tech').click();
  const researchButton = page.locator(`[data-research="${technology.id}"]`);
  await expect(researchButton).toBeVisible();
  await expect(researchButton).toBeEnabled();
  await researchButton.click();
  await expect.poll(() => page.evaluate((id) => (
    Boolean(window.Game.getState().researchedTechs[id])
  ), technology.id)).toBe(true);

  await navigationTab(page, 'resources').click();
  return technology;
}

async function storageSnapshot(page, resourceId) {
  return page.evaluate((id) => {
    const game = window.Game;
    const state = game.getState();
    const entry = game.resources.getResourceData(id);
    let level;

    if (typeof game.getStorageLevel === 'function') {
      level = game.getStorageLevel(id);
    } else if (state.storageLevels) {
      level = state.storageLevels[id] || 0;
    } else if (entry && Number.isFinite(entry.storageLevel)) {
      level = entry.storageLevel;
    }

    return {
      current: entry.current,
      capacity: game.getResourceCapacity(id),
      level
    };
  }, resourceId);
}

test('新时间线的常规物资仓储上限从50开始', async ({ page }) => {
  await preparePage(page);

  const capacities = await page.evaluate(() => {
    const content = window.Game.content;
    const entries = window.Game.resources.entries;
    const allowedSpecialIds = new Set([
      'science',
      'rocketFuel',
      'energy',
      'plasma',
      'antimatter'
    ]);
    const managed = Object.keys(content.resources).filter((id) => (
      !(allowedSpecialIds.has(id) && content.resources[id].storageMode)
    ));
    const declaredSpecial = Object.keys(content.resources)
      .filter((id) => allowedSpecialIds.has(id) && content.resources[id].storageMode)
      .map((id) => ({ id, mode: content.resources[id].storageMode }));

    return {
      managed: managed.map((id) => ({ id, capacity: entries[id].capacity })),
      declaredSpecial,
      starting: (content.startingResources || []).map((id) => ({
        id,
        capacity: entries[id].capacity
      }))
    };
  });

  expect(capacities.managed.length).toBeGreaterThan(0);
  expect(capacities.managed.filter((resource) => resource.capacity !== 50)).toEqual([]);
  expect(capacities.declaredSpecial.every((resource) => (
    ['science', 'rocketFuel', 'energy', 'plasma', 'antimatter'].includes(resource.id) &&
    Boolean(resource.mode)
  ))).toBe(true);
  expect(capacities.starting.map((resource) => resource.id).sort()).toEqual(
    STARTING_RESOURCE_IDS.slice().sort()
  );
  expect(capacities.starting.map((resource) => resource.capacity)).toEqual([50, 50, 50]);
});

test('开局用5份科研档案研究仓储，库存本身不会自然解锁仓储', async ({ page }) => {
  await preparePage(page);

  const technology = await storageTech(page);
  expect(technology.candidateCount, '应当只有一项仓储解锁科技').toBe(1);
  expect(technology.cost).toEqual({ science: 5 });
  expect(technology.available).toBe(true);
  expect(technology.researched).toBe(false);
  await expect(storagePanel(page)).toBeHidden();
  await expect(storageUpgradeButton(page, 'silverTael')).toBeHidden();

  const afterStocking = await page.evaluate(({ ids, techId }) => {
    ids.forEach((id) => {
      window.Game.resources.add(id, window.Game.getResourceCapacity(id));
    });
    const upgradeAttempt = window.Game.upgradeStorage(ids[0]);
    window.Game.ui.render();
    return {
      researched: Boolean(window.Game.getState().researchedTechs[techId]),
      capacities: ids.map((id) => window.Game.getResourceCapacity(id)),
      amounts: ids.map((id) => window.Game.resources.get(id)),
      upgradeAttempt
    };
  }, { ids: STARTING_RESOURCE_IDS, techId: technology.id });

  expect(afterStocking.researched).toBe(false);
  expect(afterStocking.capacities).toEqual([50, 50, 50]);
  expect(afterStocking.amounts).toEqual([50, 50, 50]);
  expect(afterStocking.upgradeAttempt).toMatchObject({
    ok: false,
    code: 'storage_locked'
  });
  await expect(storagePanel(page)).toBeHidden();

  await researchStorage(page);
  await expect(storagePanel(page)).toBeVisible();
  await expect(storageUpgradeButton(page, 'silverTael')).toBeVisible();
  await expect(storagePanel(page)).toContainText(/仓储|库房/);
});

test('每次扩建指定物资仓储都会严格翻倍并清空该物资', async ({ page }) => {
  await preparePage(page);
  await researchStorage(page);

  const resourceId = 'silverTael';
  const button = storageUpgradeButton(page, resourceId);
  let snapshot = await storageSnapshot(page, resourceId);
  expect(snapshot.capacity).toBe(50);
  expect(snapshot.level).toBe(0);

  for (const expected of [
    { capacity: 100, level: 1 },
    { capacity: 200, level: 2 }
  ]) {
    await page.evaluate((id) => {
      const game = window.Game;
      game.resources.add(id, game.getResourceCapacity(id));
      game.ui.render();
    }, resourceId);

    await expect(button).toBeVisible();
    await expect(button).toBeEnabled();
    await button.click();

    await expect.poll(async () => storageSnapshot(page, resourceId)).toMatchObject({
      current: 0,
      capacity: expected.capacity,
      level: expected.level
    });
    snapshot = await storageSnapshot(page, resourceId);
    expect(snapshot.capacity).toBe(expected.capacity);
  }
});

test('存档读档保留仓储科技、等级和翻倍后的容量', async ({ page }) => {
  // 此用例需要在 reload 后保留 localStorage；每个 Playwright 测试本身使用独立上下文。
  await preparePage(page, { clearStorage: false });
  const technology = await researchStorage(page);
  const resourceId = 'silverTael';

  await page.evaluate((id) => {
    const game = window.Game;
    game.resources.add(id, game.getResourceCapacity(id));
    game.ui.render();
  }, resourceId);
  await storageUpgradeButton(page, resourceId).click();
  await expect.poll(async () => storageSnapshot(page, resourceId)).toMatchObject({
    current: 0,
    capacity: 100,
    level: 1
  });

  const persistedLevel = await page.evaluate((id) => {
    const game = window.Game;
    game.save(true);
    const payload = JSON.parse(localStorage.getItem(game.content.saveKey));
    return payload && payload.state && payload.state.storageLevels
      ? payload.state.storageLevels[id]
      : undefined;
  }, resourceId);
  expect(persistedLevel).toBe(1);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.Game && window.Game.getState());

  const restored = await storageSnapshot(page, resourceId);
  expect(restored).toEqual({ current: 0, capacity: 100, level: 1 });
  expect(await page.evaluate((id) => (
    Boolean(window.Game.getState().researchedTechs[id])
  ), technology.id)).toBe(true);
  await expect(storagePanel(page)).toBeVisible();
  await expect(storageUpgradeButton(page, resourceId)).toBeVisible();
});
