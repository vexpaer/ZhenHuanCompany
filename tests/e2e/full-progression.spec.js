const { expect, test } = require('@playwright/test');
const { preparePage } = require('./helpers');

test('可从碎玉轩完整推进至宇宙加冕并安全重启时间线', async ({ page }) => {
  const errors = await preparePage(page);

  const result = await page.evaluate(() => {
    const game = window.Game;
    const content = game.content;
    const failures = [];

    function stockAll() {
      Object.keys(content.resources).forEach((id) => {
        const entry = game.resources.getResourceData(id);
        if (!entry || !entry.unlocked) return;
        if (content.resources[id].storageMode !== 'unlimited' && game.isStorageUnlocked()) {
          let guard = 0;
          while (game.getResourceCapacity(id) < 1e9 && guard < 40) {
            game.resources.add(id, game.getResourceCapacity(id));
            requireOk(`仓储/${content.resources[id].name}`, game.upgradeStorage(id));
            guard += 1;
          }
        }
        game.resources.add(id, 1e12);
      });
    }

    function requireOk(label, actionResult) {
      if (!actionResult || !actionResult.ok) {
        failures.push(`${label}: ${actionResult ? actionResult.message : '没有返回结果'}`);
      }
    }

    function researchEverythingAvailable() {
      let changed = true;
      while (changed) {
        changed = false;
        Object.keys(content.techs).forEach((techId) => {
          if (!game.getState().researchedTechs[techId] && game.isTechAvailable(techId)) {
            stockAll();
            const result = game.researchTech(techId);
            requireOk(`科技/${content.techs[techId].name}`, result);
            if (result && result.ok) changed = true;
          }
        });
      }
    }

    stockAll();
    content.regionOrder.forEach((regionId) => {
      content.regions[regionId].projects.forEach((project) => {
        researchEverythingAvailable();
        stockAll();
        requireOk(`${content.regions[regionId].name}/${project.name}`,
          game.progression.completeProject(regionId, project.id));
      });
    });

    researchEverythingAvailable();

    for (let index = 0; index < 12; index += 1) {
      stockAll();
      requireOk(`星系/${content.starNames[index]}`, game.controlStar(index));
    }

    content.dysonStages.forEach((stage, index) => {
      stockAll();
      requireOk(`戴森球/${stage.name}`, game.completeDysonStage(index));
    });

    content.throneStages.forEach((stage, index) => {
      stockAll();
      requireOk(`宇宙凤座/${stage.name}`, game.completeThroneStage(index));
    });

    const beforeRestart = {
      coronated: game.getState().coronated,
      coronations: game.getState().legacy.coronations,
      darkMatter: game.getState().legacy.darkMatter,
      stars: game.getControlledStarCount(),
      factions: Object.values(game.getFactionCounts()).filter((count) => count > 0).length,
      dyson: game.getState().dysonSpheres,
      phoenixSeal: game.getState().storyItems.phoenixSeal
    };

    game.save(true);
    const loaded = game.load();
    if (!loaded) failures.push('宇宙加冕存档无法重新载入');
    const afterLoad = {
      coronated: game.getState().coronated,
      region: game.getState().currentRegion,
      stars: game.getControlledStarCount(),
      dyson: game.getState().dysonSpheres,
      stargate: Boolean(game.getState().flags.stargateActive),
      throne: Boolean(game.getState().throneStages.coronation)
    };
    requireOk('时间线重启', game.restartTimeline());

    const afterRestart = {
      era: game.getState().currentEra,
      region: game.getState().currentRegion,
      timeline: game.getState().legacy.timeline,
      coronations: game.getState().legacy.coronations,
      darkMatter: game.getState().legacy.darkMatter,
      stars: game.getControlledStarCount(),
      dyson: game.getState().dysonSpheres,
      phoenixSeal: game.getState().storyItems.phoenixSeal || 0,
      speed: game.getProductionMultiplier(),
      secondTimelineAchievement: Boolean(game.getState().achievements.secondTimeline)
    };

    return { failures, beforeRestart, afterLoad, afterRestart };
  });

  expect(errors).toEqual([]);
  expect(result.failures).toEqual([]);
  expect(result.beforeRestart).toMatchObject({
    coronated: true,
    coronations: 1,
    stars: 12,
    factions: 6,
    dyson: 1,
    phoenixSeal: 1
  });
  expect(result.beforeRestart.darkMatter).toBeGreaterThan(0);
  expect(result.afterLoad).toMatchObject({
    coronated: true,
    region: 'solCenter',
    stars: 12,
    dyson: 1,
    stargate: true,
    throne: true
  });
  expect(result.afterRestart).toMatchObject({
    era: 'palace',
    region: 'suiyu',
    timeline: 1,
    coronations: 1,
    stars: 0,
    dyson: 0,
    phoenixSeal: 0,
    secondTimelineAchievement: true
  });
  expect(result.afterRestart.darkMatter).toBe(result.beforeRestart.darkMatter);
  expect(result.afterRestart.speed).toBeGreaterThanOrEqual(1.5);
});
