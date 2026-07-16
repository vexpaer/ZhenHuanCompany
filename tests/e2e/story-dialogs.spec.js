const { expect, test } = require('@playwright/test');
const { SAVE_KEY, dismissStoryDialog, preparePage } = require('./helpers');

async function waitForGame(page) {
  await page.waitForFunction(() => (
    window.Game &&
    typeof window.Game.getState === 'function' &&
    window.Game.getState() &&
    document.querySelector('#appShell:not([hidden])')
  ), null, { timeout: 10_000 });
}

test('新存档显示开场剧情，读过后刷新不再重复', async ({ page }) => {
  const errors = await preparePage(page, { dismissStory: false });
  const modal = page.locator('#storyModal');

  await expect(modal).toBeVisible();
  await expect(modal).toHaveAttribute('data-story-id', 'opening');
  await expect(modal.locator('[data-story-title]')).not.toHaveText('');
  await expect(modal.locator('[data-story-body]')).not.toHaveText('');
  await expect(modal.locator('[data-close-story]')).not.toHaveText('');

  expect(await dismissStoryDialog(page)).toBe(true);

  const persisted = await page.evaluate((saveKey) => {
    const payload = JSON.parse(localStorage.getItem(saveKey));
    return {
      stateSeen: Boolean(window.Game.getState().seenStoryDialogs.opening),
      saveSeen: Boolean(payload && payload.state && payload.state.seenStoryDialogs.opening)
    };
  }, SAVE_KEY);
  expect(persisted).toEqual({ stateSeen: true, saveSeen: true });

  await page.reload({ waitUntil: 'domcontentloaded' });
  await waitForGame(page);
  await expect(modal).toBeHidden();
  await expect(modal).not.toHaveAttribute('data-story-id', 'opening');
  expect(await page.evaluate(() => window.Game.getUnseenStoryDialogs())).not.toContain('opening');
  expect(errors).toEqual([]);
});

test('完成碎玉轩最后项目显示地区剧情，读过后刷新不再重复', async ({ page }) => {
  const errors = await preparePage(page);

  const progress = await page.evaluate(() => {
    const game = window.Game;
    const content = game.content;
    const failures = [];

    function stockCost(cost) {
      for (const [id, rawAmount] of Object.entries(cost || {})) {
        const amount = Number(rawAmount);
        if (amount <= 0) continue;
        const entry = game.resources.getResourceData(id);
        if (!entry || !entry.unlocked) {
          failures.push(`物资未解锁：${id}`);
          return false;
        }

        if (content.resources[id].storageMode !== 'unlimited') {
          let guard = 0;
          while (game.getResourceCapacity(id) < amount && guard < 40) {
            game.resources.add(id, game.getResourceCapacity(id));
            const result = game.upgradeStorage(id);
            if (!result.ok) {
              failures.push(`仓储扩建失败：${id}/${result.message}`);
              return false;
            }
            guard += 1;
          }
        }

        const missing = Math.max(0, amount - game.resources.get(id));
        game.resources.add(id, missing);
      }
      return game.canAfford(cost || {});
    }

    for (const techId of [
      'storageUpgrades',
      'palaceAdministration',
      'weavingProcurement',
      'archiveCopying'
    ]) {
      const tech = content.techs[techId];
      if (!game.isTechAvailable(techId) || !stockCost(tech.cost)) {
        failures.push(`科技无法准备：${techId}`);
        break;
      }
      const result = game.researchTech(techId);
      if (!result.ok) failures.push(`科技研究失败：${techId}/${result.message}`);
    }

    const results = [];
    for (const project of content.regions.suiyu.projects) {
      if (!stockCost(project.cost)) {
        failures.push(`项目无法准备：${project.id}`);
        break;
      }
      const result = game.progression.completeProject('suiyu', project.id);
      results.push({ id: project.id, ok: result.ok, regionCompleted: result.regionCompleted });
      if (!result.ok) {
        failures.push(`项目完成失败：${project.id}/${result.message}`);
        break;
      }
    }

    return { failures, results, regionComplete: Boolean(game.getState().completedRegions.suiyu) };
  });

  expect(progress.failures).toEqual([]);
  expect(progress.regionComplete).toBe(true);
  expect(progress.results.at(-1)).toMatchObject({ id: 'openStudy', ok: true, regionCompleted: true });

  const modal = page.locator('#storyModal');
  await expect(modal).toBeVisible();
  await expect(modal).toHaveAttribute('data-story-id', 'suiyu');
  await expect(modal.locator('[data-story-title]')).toHaveText('碎玉轩初定');
  await expect(modal.locator('[data-story-body]')).toContainText('翊坤宫');
  await expect(modal.locator('[data-close-story]')).toHaveText('前往翊坤宫');

  expect(await dismissStoryDialog(page)).toBe(true);
  expect(await page.evaluate(() => window.Game.getState().seenStoryDialogs.suiyu)).toBe(true);

  await page.reload({ waitUntil: 'domcontentloaded' });
  await waitForGame(page);
  await expect(modal).toBeHidden();
  expect(await page.evaluate(() => window.Game.getUnseenStoryDialogs())).not.toContain('suiyu');
  expect(errors).toEqual([]);
});

test('剧情内容覆盖开场与全部地区，并具备完整可显示字段', async ({ page }) => {
  await preparePage(page);

  const audit = await page.evaluate(() => {
    const content = window.Game.content;
    const expectedIds = ['opening', ...content.regionOrder];
    const storyIds = Object.keys(content.storyDialogs || {});
    const invalid = expectedIds.flatMap((id) => {
      const story = content.storyDialogs && content.storyDialogs[id];
      if (!story) return [{ id, field: 'dialog' }];
      return ['title', 'body', 'continueLabel'].flatMap((field) => (
        typeof story[field] === 'string' && story[field].trim().length > 0
          ? []
          : [{ id, field }]
      ));
    });
    return { expectedIds, storyIds, invalid };
  });

  expect(audit.storyIds.sort()).toEqual(audit.expectedIds.sort());
  expect(audit.invalid).toEqual([]);
});
