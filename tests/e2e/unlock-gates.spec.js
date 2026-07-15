const { expect, test } = require('@playwright/test');
const { preparePage } = require('./helpers');

function navigationTab(page, id) {
  return page.locator(`[data-main-navigation] [data-tab="${id}"]`).first();
}

test('所有自动生产设施的正产出都是每秒至少一个的整数', async ({ page }) => {
  await preparePage(page);

  const violations = await page.evaluate(() => {
    const catalog = window.Game.getBuildingCatalog();
    const failures = [];
    Object.keys(catalog).forEach((buildingId) => {
      const building = catalog[buildingId];
      Object.keys(building.rps || {}).forEach((resourceId) => {
        const rate = Number(building.rps[resourceId]);
        if (rate > 0 && (!Number.isInteger(rate) || rate < 1)) {
          failures.push({
            buildingId,
            buildingName: building.name,
            resourceId,
            rate
          });
        }
      });
    });
    return failures;
  });

  expect(violations).toEqual([]);
});

test('除开局物资外，每种资源都有科技或天体探索解锁来源', async ({ page }) => {
  await preparePage(page);

  const audit = await page.evaluate(() => {
    const content = window.Game.content;
    const initial = new Set([...(content.startingResources || []), ...(content.startingSystemResources || [])]);
    const technology = new Set();
    const exploration = new Set();
    const invalidProjects = [];

    Object.values(content.techs).forEach((tech) => {
      (tech.unlockResources || []).forEach((id) => technology.add(id));
    });
    Object.entries(content.regions).forEach(([regionId, region]) => {
      region.projects.forEach((project) => {
        const unlocked = (project.reward && project.reward.unlockResources) || [];
        if (unlocked.length && region.era !== 'solar') {
          invalidProjects.push({ regionId, projectId: project.id, unlocked });
        }
        if (region.era === 'solar') unlocked.forEach((id) => exploration.add(id));
      });
    });

    return {
      invalidProjects,
      missing: Object.keys(content.resources).filter((id) => (
        !initial.has(id) && !technology.has(id) && !exploration.has(id)
      ))
    };
  });

  expect(audit.invalidProjects).toEqual([]);
  expect(audit.missing).toEqual([]);
});

test('第一级科研设施从新档开始就在科技页可见且可建造', async ({ page }) => {
  await preparePage(page);

  const initial = await page.evaluate(() => {
    const game = window.Game;
    const entries = game.resources.entries;
    const catalog = game.getBuildingCatalog();
    const candidates = Object.keys(catalog)
      .filter((id) => catalog[id].resource === 'science' && game.isBuildingAvailable(id))
      .sort((left, right) => (catalog[left].tier || 0) - (catalog[right].tier || 0));
    const id = candidates[0];
    const cost = id ? game.getBuildingCost(id, 1) : {};
    return {
      scienceUnlocked: Boolean(entries.science && entries.science.unlocked),
      id,
      name: id && catalog[id].name,
      cost,
      costResourceIds: Object.keys(cost).sort()
    };
  });

  expect(initial.scienceUnlocked).toBe(true);
  expect(initial.id, '新档必须有可用的科研档案生产设施').toBeTruthy();
  expect(initial.costResourceIds.length).toBeGreaterThan(0);
  expect(initial.costResourceIds.every((id) => (
    ['silverTael', 'jewelry', 'palaceWood'].includes(id)
  )), '初始科研设施只能使用首批三种物资').toBe(true);

  await navigationTab(page, 'tech').click();
  const facility = page.locator(`#tab-tech [data-building-card="${initial.id}"]`);
  await expect(facility).toBeVisible();
  await expect(facility).toContainText(initial.name);

  const buyButton = facility.locator('[data-buy-building]');
  await expect(buyButton).toBeDisabled();

  await page.evaluate(({ cost }) => {
    Object.keys(cost).forEach((resourceId) => {
      window.Game.resources.add(resourceId, cost[resourceId]);
    });
  }, { cost: initial.cost });
  await expect(buyButton).toBeEnabled();
  await buyButton.click();

  await expect.poll(() => page.evaluate((id) => (
    window.Game.getState().buildingCounts[id] || 0
  ), initial.id)).toBe(1);
});

test('未解锁时不显示疆域、帝国工程和时间线标签', async ({ page }) => {
  await preparePage(page);

  await expect(navigationTab(page, 'territory')).toBeHidden();
  await expect(navigationTab(page, 'engineering')).toBeHidden();
  await expect(navigationTab(page, 'timeline')).toBeHidden();
});

test('疆域、帝国工程和时间线只在对应进度后出现', async ({ page }) => {
  await preparePage(page);

  const palaceResearch = await page.evaluate(() => {
    const game = window.Game;
    const storageTechId = Object.keys(game.content.techs).find((id) => game.content.techs[id].unlockStorage);
    if (!storageTechId) return { techId: null, result: null };
    const storageCost = game.content.techs[storageTechId].cost || {};
    Object.keys(storageCost).forEach((resourceId) => game.resources.add(resourceId, storageCost[resourceId]));
    const storageResult = game.researchTech(storageTechId);
    if (!storageResult.ok) return { techId: null, result: storageResult };
    const techId = Object.keys(game.content.techs).find((id) => (
      (game.content.techs[id].unlockTabs || []).includes('territory') && game.isTechAvailable(id)
    ));
    if (!techId) return { techId: null, result: null };
    const cost = game.content.techs[techId].cost || {};
    Object.keys(cost).forEach((resourceId) => game.resources.add(resourceId, cost[resourceId]));
    const result = game.researchTech(techId);
    game.ui.render();
    return { techId, result };
  });

  expect(palaceResearch.techId, '研究仓储后必须有一项开放疆域的宫廷科技').toBeTruthy();
  expect(palaceResearch.result).toMatchObject({ ok: true });
  await expect(navigationTab(page, 'territory')).toBeVisible();
  await expect(navigationTab(page, 'engineering')).toBeHidden();
  await expect(navigationTab(page, 'timeline')).toBeHidden();

  const solarUnlocked = await page.evaluate(() => window.Game.progression.unlockEra('solar'));
  expect(solarUnlocked).toBe(true);
  await expect(navigationTab(page, 'engineering')).toBeVisible();
  await expect(navigationTab(page, 'timeline')).toBeHidden();

  await page.evaluate(() => {
    window.Game.getState().coronated = true;
    window.Game.ui.render();
  });
  await expect(navigationTab(page, 'timeline')).toBeVisible();
});
