const { expect, test } = require('@playwright/test');

test('存档往返保留项目与设施，离线收益严格封顶二十四小时', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.Game && window.Game.getState());

  const prepared = await page.evaluate(() => {
    const game = window.Game;
    game.resources.add('science', 5);
    const storageTech = game.researchTech('storageUpgrades');

    function expandTo(resourceId, targetCapacity) {
      while (game.getResourceCapacity(resourceId) < targetCapacity) {
        game.resources.add(resourceId, game.getResourceCapacity(resourceId));
        const result = game.upgradeStorage(resourceId);
        if (!result.ok) return result;
      }
      return { ok: true };
    }

    const silverStorage = expandTo('silverTael', 200);
    const woodStorage = expandTo('palaceWood', 200);
    game.resources.add('silverTael', 200);
    game.resources.add('palaceWood', 200);

    const built = game.buyBuilding('silverTaelT1', 1);
    const project = game.progression.completeProject('suiyu', 'repairHall');
    const offlineStorage = expandTo('silverTael', 131072);
    game.getState().resources.silverTael = 0;
    game.save(true);

    const key = game.content.saveKey;
    const payload = JSON.parse(localStorage.getItem(key));
    payload.state.lastSavedAt = Date.now() - 100 * 60 * 60 * 1000;
    payload.state.resources.silverTael = 0;
    localStorage.setItem(key, JSON.stringify(payload));

    return { storageTech, silverStorage, woodStorage, offlineStorage, built, project };
  });

  expect(prepared.storageTech.ok).toBeTruthy();
  expect(prepared.silverStorage.ok).toBeTruthy();
  expect(prepared.woodStorage.ok).toBeTruthy();
  expect(prepared.offlineStorage.ok).toBeTruthy();
  expect(prepared.built.ok).toBeTruthy();
  expect(prepared.project.ok).toBeTruthy();

  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.Game && window.Game.getState() && window.Game.getState().buildingCounts.silverTaelT1 === 1);

  const restored = await page.evaluate(() => ({
    silverTael: window.Game.getState().resources.silverTael,
    building: window.Game.getState().buildingCounts.silverTaelT1,
    project: window.Game.progression.isProjectComplete('suiyu', 'repairHall'),
    achievement: Boolean(window.Game.getState().achievements.firstProject),
    legacySave: localStorage.getItem('save')
  }));

  expect(errors).toEqual([]);
  expect(restored.building).toBe(1);
  expect(restored.project).toBeTruthy();
  expect(restored.achievement).toBeTruthy();
  expect(restored.legacySave).toBeNull();
  // 仓储科技也计入当前时间线的 3% 科技生产加成。
  expect(restored.silverTael).toBeGreaterThan(88900);
  expect(restored.silverTael).toBeLessThan(89100);
});
