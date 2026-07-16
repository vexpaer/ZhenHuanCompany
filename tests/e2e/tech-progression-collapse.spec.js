const { expect, test } = require('@playwright/test');
const { dismissStoryDialog, preparePage } = require('./helpers');

function navigationTab(page, id) {
  return page.locator(`[data-main-navigation] [data-tab="${id}"]`).first();
}

async function advancePalaceProgress(page, target) {
  return page.evaluate((goal) => {
    const game = window.Game;
    const content = game.content;

    function resourceUnlocked(id) {
      const entry = game.resources.entries[id];
      return Boolean(entry && entry.unlocked);
    }

    function stockCost(cost) {
      const entries = Object.entries(cost || {}).filter(([, amount]) => Number(amount) > 0);
      if (entries.some(([id]) => !resourceUnlocked(id))) return false;

      for (const [id, rawAmount] of entries) {
        const amount = Number(rawAmount);
        const resource = content.resources[id];
        if (resource && resource.storageMode !== 'unlimited' && game.isStorageUnlocked()) {
          let guard = 0;
          while (game.getResourceCapacity(id) < amount && guard < 40) {
            const capacity = game.getResourceCapacity(id);
            game.resources.add(id, capacity);
            const upgraded = game.upgradeStorage(id);
            if (!upgraded.ok) return false;
            guard += 1;
          }
        }
        game.resources.add(id, amount);
      }
      return game.canAfford(cost || {});
    }

    function targetReached() {
      if (goal.buildingId) return game.isBuildingAvailable(goal.buildingId);
      if (goal.regionId) return Boolean(game.getState().completedRegions[goal.regionId]);
      return false;
    }

    let guard = 0;
    while (!targetReached() && guard < 100) {
      let changed = false;

      for (const techId of Object.keys(content.techs)) {
        if (game.getState().researchedTechs[techId] || !game.isTechAvailable(techId)) continue;
        const tech = content.techs[techId];
        if (!stockCost(tech.cost)) continue;
        const result = game.researchTech(techId);
        if (result.ok) changed = true;
      }

      for (const regionId of content.regionOrder) {
        const state = game.getState();
        if (!state.unlockedRegions[regionId] || !game.progression.canEnterRegion(regionId)) continue;
        const region = content.regions[regionId];
        for (const project of region.projects) {
          if (game.progression.isProjectComplete(regionId, project.id)) continue;
          if (!stockCost(project.cost)) continue;
          const result = game.progression.completeProject(regionId, project.id);
          if (result.ok) changed = true;
        }
      }

      if (!changed) break;
      guard += 1;
    }

    game.ui.render();
    return {
      reached: targetReached(),
      guard,
      currentRegion: game.getState().currentRegion
    };
  }, target);
}

test('每项科技只解锁一个独立内容，不混合多种解锁效果', async ({ page }) => {
  await preparePage(page);

  const audit = await page.evaluate(() => {
    function unlockItemCount(value) {
      if (Array.isArray(value)) return value.length;
      if (value && typeof value === 'object') return Object.keys(value).length;
      return value === undefined || value === null || value === false || value === '' ? 0 : 1;
    }

    return Object.entries(window.Game.content.techs).flatMap(([id, tech]) => {
      const unlocks = Object.entries(tech)
        .filter(([key]) => /^unlock/i.test(key))
        .map(([key, value]) => ({ key, count: unlockItemCount(value) }))
        .filter((entry) => entry.count > 0);
      const total = unlocks.reduce((sum, entry) => sum + entry.count, 0);
      const resourceCount = Array.isArray(tech.unlockResources) ? tech.unlockResources.length : 0;

      if (resourceCount <= 1 && unlocks.length <= 1 && total <= 1) return [];
      return [{ id, resourceCount, unlocks, total }];
    });
  });

  expect(audit).toEqual([]);
});

test('科研成本形成递增门槛，同时保留五点科研的仓储入门项', async ({ page }) => {
  await preparePage(page);

  const audit = await page.evaluate(() => {
    const techs = window.Game.content.techs;
    const entries = Object.entries(techs);
    const onboarding = entries.filter(([, tech]) => tech.unlockStorage === true);
    const invalidCosts = [];
    const invalidEdges = [];
    const eraTotals = {};
    const eraMinimums = {
      palace: 100,
      earth: 5000,
      solar: 1000000,
      interstellar: 30000000
    };

    entries.forEach(([id, tech]) => {
      const science = Number((tech.cost || {}).science);
      const minimum = tech.unlockStorage ? 5 : (eraMinimums[tech.era] || 1);
      if (!Number.isInteger(science) || science < minimum) {
        invalidCosts.push({ id, era: tech.era, science, minimum });
      }
      eraTotals[tech.era] = (eraTotals[tech.era] || 0) + science;

      (tech.requires || []).forEach((parentId) => {
        const parent = techs[parentId];
        if (!parent) return;
        const parentScience = Number((parent.cost || {}).science);
        if (science <= parentScience) {
          invalidEdges.push({ id, science, parentId, parentScience });
        }
      });
    });

    return {
      onboarding: onboarding.map(([id, tech]) => ({ id, cost: tech.cost })),
      invalidCosts,
      invalidEdges,
      eraTotals
    };
  });

  expect(audit.onboarding).toHaveLength(1);
  expect(audit.onboarding[0].cost).toEqual({ science: 5 });
  expect(audit.invalidCosts).toEqual([]);
  expect(audit.invalidEdges).toEqual([]);
  expect(audit.eraTotals.palace).toBeGreaterThanOrEqual(30000);
  expect(audit.eraTotals.palace).toBeLessThanOrEqual(40000);
  expect(audit.eraTotals.earth).toBeGreaterThanOrEqual(3000000);
  expect(audit.eraTotals.earth).toBeLessThanOrEqual(4000000);
  expect(audit.eraTotals.solar).toBeGreaterThanOrEqual(45000000);
  expect(audit.eraTotals.solar).toBeLessThanOrEqual(60000000);
  expect(audit.eraTotals.interstellar).toBeGreaterThanOrEqual(500000000);
  expect(audit.eraTotals.interstellar).toBeLessThanOrEqual(700000000);
});

test('存在需推进疆域后解锁的二级科研设施，且科研产出为正整数', async ({ page }) => {
  await preparePage(page);

  const initial = await page.evaluate(() => {
    const game = window.Game;
    const content = game.content;
    const candidates = Object.entries(game.getBuildingCatalog())
      .filter(([, building]) => building.resource === 'science' && Number(building.tier) === 2)
      .map(([id, building]) => ({
        id,
        tier: Number(building.tier),
        rate: Number((building.rps || {}).science),
        unlockRegion: building.unlockRegion || null,
        unlockTech: building.unlockTech || null,
        available: game.isBuildingAvailable(id),
        validRegionGate: Boolean(
          building.unlockRegion &&
          content.regionOrder.indexOf(building.unlockRegion) > content.regionOrder.indexOf(content.regionOrder[0])
        ),
        validTechGate: Boolean(building.unlockTech && content.techs[building.unlockTech])
      }));
    return candidates;
  });

  expect(initial.length, '至少应有一台二级科研设施').toBeGreaterThan(0);
  initial.forEach((building) => {
    expect(building.available, `${building.id} 不应在新档直接可用`).toBe(false);
    expect(building.validRegionGate || building.validTechGate, `${building.id} 必须有进度解锁条件`).toBe(true);
    expect(Number.isInteger(building.rate) && building.rate >= 1, `${building.id} 科研产出必须为正整数`).toBe(true);
  });

  const progress = await advancePalaceProgress(page, { buildingId: initial[0].id });
  expect(progress.reached, `${initial[0].id} 应在满足其进度条件后解锁`).toBe(true);
});

test('科技研究成功后默认收入折叠归档，并可手动展开', async ({ page }) => {
  await preparePage(page);

  const prepared = await page.evaluate(() => {
    const game = window.Game;
    const candidate = Object.entries(game.content.techs).find(([id, tech]) => (
      game.isTechAvailable(id) &&
      Object.keys(tech.cost || {}).every((resourceId) => game.resources.entries[resourceId].unlocked)
    ));
    if (!candidate) return null;

    const [id, tech] = candidate;
    Object.entries(tech.cost || {}).forEach(([resourceId, amount]) => {
      game.resources.add(resourceId, amount);
    });
    game.ui.render();
    return { id, era: tech.era };
  });

  expect(prepared, '新档必须有可研究的入门科技').not.toBeNull();
  await navigationTab(page, 'tech').click();
  const researchButton = page.locator(`[data-research="${prepared.id}"]`);
  await expect(researchButton).toBeVisible();
  await expect(researchButton).toBeEnabled();
  await researchButton.click();

  await expect.poll(() => page.evaluate((id) => (
    Boolean(window.Game.getState().researchedTechs[id])
  ), prepared.id)).toBe(true);

  const toggle = page.locator(`[data-completed-tech-toggle="${prepared.era}"]`);
  const list = page.locator(`[data-completed-tech-list="${prepared.era}"]`);
  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(list).toBeHidden();
  await expect(list.locator(`[data-tech-id="${prepared.id}"]`)).toHaveCount(1);

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(list).toBeVisible();
  await expect(list.locator(`[data-tech-id="${prepared.id}"]`)).toBeVisible();
});

test('地区全部完成后默认折叠项目，并可手动展开', async ({ page }) => {
  await preparePage(page);

  const firstRegion = await page.evaluate(() => window.Game.content.regionOrder[0]);
  const progress = await advancePalaceProgress(page, { regionId: firstRegion });
  expect(progress.reached, `${firstRegion} 应能通过公开游戏流程完成`).toBe(true);
  await dismissStoryDialog(page);

  await navigationTab(page, 'territory').click();
  const region = page.locator(`[data-region-id="${firstRegion}"]`);
  const toggle = region.locator(`[data-region-toggle="${firstRegion}"]`);
  const projects = region.locator(`[data-region-projects="${firstRegion}"]`);

  await expect(region).toBeVisible();
  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(projects).toBeHidden();

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(projects).toBeVisible();
});
