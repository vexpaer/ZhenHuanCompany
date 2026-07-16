(function (global, $) {
    'use strict';

    var Game = global.Game;
    var C = Game.content;
    var ui = {
        tab: 'resources',
        selectedResource: 'silverTael',
        buyAmount: 1,
        starPage: 0,
        faction: 'all',
        expandedTechArchives: {},
        expandedRegions: {},
        lastDynamicRender: 0
    };
    var storyQueue = [];
    var activeStoryId = null;
    var storyReturnFocus = null;

    function resetDisclosureState() {
        ui.expandedTechArchives = {};
        ui.expandedRegions = {};
    }

    function esc(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function state() {
        return Game.getState();
    }

    function format(value) {
        return Game.formatNumber(value);
    }

    function formatDate(value) {
        var date = new Date(Number(value) || Date.now());
        return date.toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    }

    function icon(resourceId) {
        var resource = C.resources[resourceId];
        return '<span class="resource-glyph" aria-hidden="true">' + esc(resource ? resource.icon : '物') + '</span>';
    }

    function costHTML(cost, discount) {
        var current = state().resources;
        var entries = [];
        discount = discount == null ? 1 : discount;
        Object.keys(cost || {}).forEach(function (id) {
            var required = Math.ceil((Number(cost[id]) || 0) * discount);
            if (!required) return;
            entries.push('<span class="cost-chip ' + ((current[id] || 0) >= required ? 'is-ready' : 'is-missing') + '" data-cost-resource="' + esc(id) + '" data-cost-required="' + required + '">' +
                esc(Game.getResourceName(id)) + ' ' + format(current[id] || 0) + '／' + format(required) + '</span>');
        });
        return entries.length ? entries.join('') : '<span class="cost-chip is-ready">无额外物资</span>';
    }

    function rewardHTML(reward) {
        var parts = [];
        if (!reward) return '';
        Object.keys(reward.resources || {}).forEach(function (id) {
            parts.push(Game.getResourceName(id) + ' +' + format(reward.resources[id]));
        });
        if ((reward.unlockResources || []).length) {
            parts.push('开放物资：' + reward.unlockResources.map(function (id) { return Game.getResourceName(id); }).join('、'));
        }
        if (reward.unlockStorage) parts.push('开放各类物资仓储扩建');
        if ((reward.unlockTabs || []).indexOf('territory') >= 0) parts.push('开放疆域事务');
        if (reward.era) parts.push('开放' + C.eras.filter(function (era) { return era.id === reward.era; })[0].name);
        if (reward.storyItem === 'phoenixSeal') parts.push('唯一剧情物品：凤印');
        if (reward.title) parts.push('称号：' + reward.title);
        return parts.length ? '<p class="reward-line">完成所得：' + esc(parts.join(' · ')) + '</p>' : '';
    }

    function resultFeedback(result) {
        if (result && !result.ok) Game.notify(result.message || '当前无法完成此操作。', 'warning');
    }

    function currentTitle() {
        return Game.getPageTitle();
    }

    function sectionHeading(description, statistic) {
        return '<div class="section-heading"><p class="section-intro">' + esc(description) + '</p>' +
            (statistic ? '<div class="stat-pill">' + esc(statistic) + '</div>' : '') + '</div>';
    }

    function renderHeader() {
        var s = state();
        var era = Game.getEra();
        var title = currentTitle();
        if (!Game.isTabUnlocked(ui.tab)) ui.tab = 'resources';
        document.title = '甄嬛公司 · ' + title;
        document.body.setAttribute('data-theme', era.theme);
        document.body.classList.toggle('reduce-motion', !!s.settings.reduceMotion);
        $('[data-game-title]').text('甄嬛公司');
        $('[data-page-title]').text(title);
        $('[data-era-name]').text(era.name);
        $('[data-rank]').text(Game.getRank());
        $('[data-current-region]').text(C.regions[s.currentRegion] ? C.regions[s.currentRegion].name : '碎玉轩');
        $('[data-timeline-number]').text('第' + (s.legacy.timeline + 1) + '条时间线');
        $('[data-production-multiplier]').text('×' + Game.getProductionMultiplier().toFixed(2));
        $('[data-autosave-state]').text(s.settings.autosave ? '自动存档已开启' : '自动存档已关闭');
        $('[data-tab]').each(function () {
            var tab = $(this).attr('data-tab');
            var unlocked = Game.isTabUnlocked(tab);
            var selected = unlocked && tab === ui.tab;
            $(this).closest('li').prop('hidden', !unlocked);
            $(this).toggleClass('is-active', selected).attr('aria-selected', selected ? 'true' : 'false');
        });
        $('[data-tab-panel]').each(function () {
            var selected = $(this).attr('data-tab-panel') === ui.tab;
            $(this).toggleClass('is-active', selected).attr('hidden', selected ? null : 'hidden');
        });
    }

    function visibleResources() {
        return Object.keys(C.resources).filter(function (id) {
            return !!state().unlockedResources[id] && C.resources[id].panel !== 'technology';
        });
    }

    function renderResourceListItem(id, rates) {
        var resource = C.resources[id];
        var s = state();
        var rate = rates[id] || 0;
        var selected = ui.selectedResource === id;
        var manualGain = Game.getManualGain();
        return '<article class="resource-nav-item ' + (selected ? 'is-selected' : '') + '" data-resource-id="' + esc(id) + '">' +
            '<button class="resource-nav-main" type="button" data-resource-select="' + esc(id) + '" aria-current="' + (selected ? 'true' : 'false') + '">' +
                icon(id) +
                '<span class="resource-nav-copy" data-resource-summary="' + esc(id) + '"><strong class="resource-nav-name">' + esc(resource.name) + '</strong><small data-resource-rate="' + esc(id) + '" class="resource-nav-rate ' + (rate < 0 ? 'negative' : '') + '">' + (rate >= 0 ? '+' : '') + format(rate) + '／秒</small></span>' +
                '<span class="resource-nav-amount"><strong data-resource-amount="' + esc(id) + '">' + format(s.resources[id]) + '</strong><small>／<span data-resource-capacity="' + esc(id) + '">' + format(Game.getResourceCapacity(id)) + '</span></small></span>' +
            '</button>' +
            '<button type="button" class="resource-quick-gather" data-gather="' + esc(id) + '" aria-label="' + esc(resource.name) + '增加' + format(manualGain) + '">+' + format(manualGain) + '</button>' +
        '</article>';
    }

    function productionText(rps) {
        var positives = [];
        var negatives = [];
        Object.keys(rps || {}).forEach(function (id) {
            var value = rps[id];
            var text = Game.getResourceName(id) + ' ' + (value > 0 ? '+' : '') + format(value) + '／秒';
            (value >= 0 ? positives : negatives).push(text);
        });
        return '<p class="production-line"><span>' + esc(positives.join(' · ') || '无产出') + '</span>' +
            (negatives.length ? '<span class="negative">消耗：' + esc(negatives.join(' · ')) + '</span>' : '') + '</p>';
    }

    function renderBuildingCard(id) {
        var catalog = Game.getBuildingCatalog();
        var definition = catalog[id];
        var count = Number(state().buildingCounts[id]) || 0;
        var amount = ui.buyAmount;
        var effectiveAmount = amount === 'max' ? Game.maxAffordableBuildings(id) : amount;
        var cost = Game.getBuildingCost(id, Math.max(1, effectiveAmount || 1));
        var canBuy = effectiveAmount > 0 && Game.canAfford(cost);
        return '<article class="facility-card" data-building-card="' + esc(id) + '">' +
            '<div class="facility-heading"><div><span class="eyebrow">第' + esc(definition.tier) + '级设施</span><h4>' + esc(definition.name) + '</h4></div><span class="count-badge">' + format(count) + '座</span></div>' +
            '<p>' + esc(definition.desc) + '</p>' +
            productionText(definition.rps) +
            '<div class="cost-list">' + costHTML(cost) + '</div>' +
            '<button type="button" class="button button-primary button-block" data-buy-building="' + esc(id) + '" ' + (canBuy ? '' : 'disabled') + '>建造' + (amount === 'max' ? '最大数量' : ' × ' + amount) + '</button>' +
        '</article>';
    }

    function renderStoragePanel(id) {
        var resource = C.resources[id];
        var amount;
        var capacity;
        var nextCapacity;
        var level;
        var ready;
        var progress;
        if (!resource || resource.storageMode === 'unlimited' || !Game.isStorageUnlocked()) return '';
        amount = Number(state().resources[id]) || 0;
        capacity = Game.getResourceCapacity(id);
        nextCapacity = Math.min(Number.MAX_SAFE_INTEGER, capacity * 2);
        level = Game.getStorageLevel(id);
        ready = amount >= capacity && nextCapacity > capacity;
        progress = capacity > 0 ? Math.min(100, Math.floor(amount / capacity * 100)) : 0;
        return '<section class="storage-upgrade-panel" data-storage-panel data-storage-resource="' + esc(id) + '">' +
            '<div class="storage-inline-copy"><span>库房 · 第' + level + '次扩建</span><strong><b data-storage-current="' + esc(id) + '">' + format(amount) + '</b>／<b data-resource-capacity="' + esc(id) + '">' + format(capacity) + '</b></strong><span aria-hidden="true">→</span><strong>' + format(nextCapacity) + '</strong></div>' +
            '<div class="storage-progress" aria-hidden="true"><span data-storage-progress="' + esc(id) + '" style="width:' + progress + '%"></span></div>' +
            '<button type="button" class="button button-primary" data-upgrade-storage="' + esc(id) + '" ' + (ready ? '' : 'disabled') + '>清空并扩建至 ' + format(nextCapacity) + '</button>' +
        '</section>';
    }

    function renderResources() {
        var ids = visibleResources();
        var rates = Game.getProductionRates();
        var categories = [];
        var selectedBuildings;
        var selectedResource;
        var selectedRate;
        var palaceTrade;
        var manualGain = Game.getManualGain();
        var catalog = Game.getBuildingCatalog();
        var output = sectionHeading('亲自核验一批物资入库，再以库务扩建和生产设施持续补给。', '总产能 ' + Game.getProductionMultiplier().toFixed(2) + ' 倍');

        if (ids.indexOf(ui.selectedResource) < 0) ui.selectedResource = ids[0];
        selectedResource = C.resources[ui.selectedResource];
        selectedRate = rates[ui.selectedResource] || 0;
        palaceTrade = C.palaceResources.indexOf(ui.selectedResource) >= 0 && state().unlockedEras.earth;
        ids.forEach(function (id) {
            var category = C.resources[id].category;
            if (categories.indexOf(category) < 0) categories.push(category);
        });

        output += '<div class="resource-workbench" data-resource-workbench><aside class="resource-sidebar" data-resource-sidebar aria-label="已解锁物资">' +
            '<header class="resource-sidebar-header"><div><span class="eyebrow">帝国总库</span><h3>已解锁物资</h3></div><span>' + ids.length + '项</span></header><div class="resource-sidebar-scroll">';
        categories.forEach(function (category) {
            var group = ids.filter(function (id) { return C.resources[id].category === category; });
            output += '<section class="resource-nav-group"><h4>' + esc(category) + '</h4>';
            group.forEach(function (id) { output += renderResourceListItem(id, rates); });
            output += '</section>';
        });
        output += '</div><footer class="resource-sidebar-hint"><span>新物资会随采办、项目与时代逐步出现</span></footer></aside>';

        selectedBuildings = Object.keys(catalog).filter(function (id) {
            return catalog[id].resource === ui.selectedResource && (Game.isBuildingAvailable(id) || (state().buildingCounts[id] || 0) > 0);
        }).sort(function (left, right) { return catalog[left].tier - catalog[right].tier; });

        output += '<section class="resource-detail" data-resource-detail data-resource-detail-id="' + esc(ui.selectedResource) + '"><header class="resource-detail-hero">' +
            '<div class="resource-detail-identity">' + icon(ui.selectedResource) + '<div class="resource-detail-copy"><span class="eyebrow">' + esc(selectedResource.category) + '</span><div class="resource-name-row"><h3>' + esc(selectedResource.name) + '</h3><div class="resource-title-stats"><span><small>每秒变化</small><strong data-resource-rate="' + esc(ui.selectedResource) + '" class="' + (selectedRate < 0 ? 'negative' : '') + '">' + (selectedRate >= 0 ? '+' : '') + format(selectedRate) + '／秒</strong></span><span><small>生产设施</small><strong data-resource-facility-count>' + selectedBuildings.length + '类已开放</strong></span></div></div><p>' + esc(Game.getResourceDescription(ui.selectedResource)) + '</p></div></div>' +
            '<div class="resource-detail-balance"><small>当前库存</small><strong data-resource-amount="' + esc(ui.selectedResource) + '">' + format(state().resources[ui.selectedResource]) + '</strong><span>容量 <b data-resource-capacity="' + esc(ui.selectedResource) + '">' + format(Game.getResourceCapacity(ui.selectedResource)) + '</b></span></div></header>' +
            '<div class="resource-control-row" data-resource-actions><div class="manual-gather-actions"><button type="button" class="button button-primary manual-gather-button" data-gather="' + esc(ui.selectedResource) + '">+' + format(manualGain) + ' ' + esc(selectedResource.name) + '</button>' +
            (palaceTrade ? '<button type="button" class="button button-quiet" data-trade="' + esc(ui.selectedResource) + '">皇家贸易兑换</button>' : '') + '</div>' + renderStoragePanel(ui.selectedResource) + '</div>' +
            '<section class="resource-facilities"><div class="subsection-heading resource-facilities-heading"><h3>' + esc(selectedResource.name) + '生产线</h3><div class="segmented" aria-label="建造数量">';
        [1, 10, 100, 'max'].forEach(function (amount) {
            output += '<button type="button" data-buy-amount="' + amount + '" class="' + (String(ui.buyAmount) === String(amount) ? 'is-active' : '') + '">' + (amount === 'max' ? '最大' : amount) + '</button>';
        });
        output += '</div></div><div class="facility-grid resource-facility-grid">';
        if (!selectedBuildings.length) output += '<div class="empty-state"><strong>生产设施尚未开放</strong><p>继续采办并推进疆域工程，所需材料与设施会依次开放。</p></div>';
        selectedBuildings.forEach(function (id) { output += renderBuildingCard(id); });
        output += '</div></section></section></div>';
        $('#tab-resources').html(output);
    }

    function technologyCardHTML(id, researched, s) {
        var tech = C.techs[id];
        var available = Game.isTechAvailable(id);
        var discount = Math.max(0.5, 1 - s.legacy.upgrades.research * 0.08);
        var affordable = Game.canAfford(tech.cost, discount);
        return '<article class="data-card ' + (researched ? 'is-complete' : (!available ? 'is-locked' : '')) + '" data-tech-card="' + esc(id) + '" data-tech-id="' + esc(id) + '">' +
            '<div class="card-kicker">' + (researched ? '研究完成' : (available ? '可以研究' : '等待前置科技')) + '</div>' +
            '<h4>' + esc(tech.name) + '</h4><p>' + esc(tech.desc) + '</p>' +
            rewardHTML(tech) +
            '<div class="cost-list">' + costHTML(tech.cost, discount) + '</div>' +
            (researched ? '<span class="completion-mark">已归档</span>' : '<button type="button" class="button button-primary button-block" data-research="' + esc(id) + '" ' + (available && affordable ? '' : 'disabled') + '>投入研究</button>') +
        '</article>';
    }

    function renderTechnology() {
        var s = state();
        var catalog = Game.getBuildingCatalog();
        var scienceBuildings = Object.keys(catalog).filter(function (id) {
            return catalog[id].resource === 'science' && (Game.isBuildingAvailable(id) || (s.buildingCounts[id] || 0) > 0);
        }).sort(function (left, right) { return catalog[left].tier - catalog[right].tier; });
        var scienceRate = Game.getProductionRates().science || 0;
        var output = sectionHeading('科技：积累科研档案，逐项研究帝国技术。', '已完成 ' + Object.keys(s.researchedTechs).length + ' 项');
        output += '<section class="research-production"><div class="subsection-heading"><div><span class="eyebrow">随疆域逐级开放</span><h3>科研档案生产</h3><p>先从碎玉轩书案起步；推进疆域后，更高等级的档案机构会依次开放。</p></div><div class="research-balance"><small>科研档案 · 容量无限</small><strong data-resource-amount="science">' + format(s.resources.science || 0) + '</strong><span data-resource-rate="science" class="' + (scienceRate < 0 ? 'negative' : '') + '">' + (scienceRate >= 0 ? '+' : '') + format(scienceRate) + '／秒</span></div></div><div class="facility-grid research-facility-grid">';
        scienceBuildings.forEach(function (id) { output += renderBuildingCard(id); });
        output += '</div></section>';
        C.eras.forEach(function (era) {
            var items = Object.keys(C.techs).filter(function (id) { return C.techs[id].era === era.id; });
            var pendingItems;
            var completedItems;
            var archiveExpanded;
            var archiveId;
            if (!items.length || !s.unlockedEras[era.id]) return;
            pendingItems = items.filter(function (id) { return !s.researchedTechs[id]; });
            completedItems = items.filter(function (id) { return !!s.researchedTechs[id]; });
            archiveExpanded = !!ui.expandedTechArchives[era.id];
            archiveId = 'completed-techs-' + era.id;
            output += '<section class="technology-era" data-technology-era="' + esc(era.id) + '">' +
                '<div class="technology-era-heading"><h3>' + esc(era.name) + '</h3><span>' + pendingItems.length + ' 项待研究</span></div>';
            if (pendingItems.length) {
                output += '<div class="card-grid" data-pending-techs="' + esc(era.id) + '">';
                pendingItems.forEach(function (id) { output += technologyCardHTML(id, false, s); });
                output += '</div>';
            } else {
                output += '<p class="technology-era-clear">本时代可见科技均已完成。</p>';
            }
            if (completedItems.length) {
                output += '<section class="completed-techs" data-completed-techs="' + esc(era.id) + '">' +
                    '<button type="button" class="completed-techs-toggle" data-completed-techs-toggle="' + esc(era.id) + '" data-completed-tech-toggle="' + esc(era.id) + '" aria-expanded="' + (archiveExpanded ? 'true' : 'false') + '" aria-controls="' + esc(archiveId) + '">' +
                        '<span><strong>已完成科技</strong><small>' + completedItems.length + ' 项研究已经归档</small></span><i aria-hidden="true"></i>' +
                    '</button>' +
                    '<div class="card-grid completed-tech-list" id="' + esc(archiveId) + '" data-completed-tech-list="' + esc(era.id) + '" data-completed-techs-body="' + esc(era.id) + '"' + (archiveExpanded ? '' : ' hidden') + '>';
                completedItems.forEach(function (id) { output += technologyCardHTML(id, true, s); });
                output += '</div></section>';
            }
            output += '</section>';
        });
        $('#tab-tech').html(output);
    }

    function regionProjectHTML(regionId, project) {
        var completed = Game.progression.isProjectComplete(regionId, project.id);
        var priorMet = (project.requires || []).every(function (id) { return Game.progression.isProjectComplete(regionId, id); }) &&
            (!project.requiresTech || !!state().researchedTechs[project.requiresTech]) &&
            Object.keys(project.cost || {}).every(function (id) {
                return Number(project.cost[id]) <= 0 || !!state().unlockedResources[id];
            });
        var accessible = Game.progression.canEnterRegion(regionId);
        var affordable = Game.canAfford(project.cost || {});
        return '<li class="project-row ' + (completed ? 'is-complete' : '') + '">' +
            '<div class="project-index">' + (completed ? '✓' : '◆') + '</div>' +
            '<div class="project-copy"><div class="project-heading"><h4>' + esc(project.name) + '</h4><span>' + (completed ? '已完成' : (priorMet ? '待建设' : '等待前置')) + '</span></div>' +
                '<p>' + esc(project.desc) + '</p>' + (project.requiresTech ? '<p class="reward-line">前置科技：' + esc(C.techs[project.requiresTech].name) + '</p>' : '') + rewardHTML(project.reward) +
                (!completed ? '<div class="cost-list">' + costHTML(project.cost) + '</div>' : '') +
            '</div>' +
            (!completed ? '<button type="button" class="button button-primary project-action" data-project="' + esc(regionId) + ':' + esc(project.id) + '" ' + (accessible && priorMet && affordable ? '' : 'disabled') + '>完成项目</button>' : '') +
        '</li>';
    }

    function renderTerritory() {
        var s = state();
        var completedCount = C.regionOrder.filter(function (id) { return !!s.completedRegions[id]; }).length;
        var output = sectionHeading('疆域推进：按顺序完成工程，逐步扩张帝国边界。', '地区 ' + completedCount + '／' + C.regionOrder.length);

        C.eras.forEach(function (era) {
            var ids = C.regionOrder.filter(function (id) {
                return C.regions[id].era === era.id && (!!s.unlockedRegions[id] || !!s.completedRegions[id]);
            });
            if (!ids.length) return;
            output += '<section class="era-region-group"><div class="era-divider"><span>' + esc(era.name) + '</span><i></i></div><div class="region-list">';
            ids.forEach(function (regionId) {
                var region = C.regions[regionId];
                var accessible = Game.progression.canEnterRegion(regionId);
                var progress = Game.progression.getRegionProgress(regionId);
                var isCurrent = s.currentRegion === regionId;
                var regionExpanded = !progress.complete || !!ui.expandedRegions[regionId];
                var projectsId = 'region-projects-' + regionId;
                output += '<article class="region-card ' + (accessible ? '' : 'is-locked ') + (progress.complete ? 'is-complete ' : '') + (progress.complete && !regionExpanded ? 'is-collapsed ' : '') + (isCurrent ? 'is-current' : '') + '" data-region-id="' + esc(regionId) + '" data-region-collapsed="' + (progress.complete && !regionExpanded ? 'true' : 'false') + '">' +
                    '<header><div class="region-title"><span class="eyebrow">' + esc(era.name) + '</span><h3>' + esc(region.name) + '</h3>' + (progress.complete && !regionExpanded ? '<small>' + progress.total + ' 项地区工程均已归档</small>' : '') + '</div><div class="region-header-actions"><div class="region-status">' + (progress.complete ? '全部完成' : (accessible ? progress.completed + '／' + progress.total : '尚未解锁')) + '</div>' +
                    (progress.complete ? '<button type="button" class="region-toggle" data-region-toggle="' + esc(regionId) + '" aria-expanded="' + (regionExpanded ? 'true' : 'false') + '" aria-controls="' + esc(projectsId) + '"><span>' + (regionExpanded ? '收起详情' : '查看详情') + '</span><i aria-hidden="true"></i></button>' : '') + '</div></header>' +
                    '<div class="region-projects" id="' + esc(projectsId) + '" data-region-projects="' + esc(regionId) + '"' + (regionExpanded ? '' : ' hidden') + '>' +
                    '<p class="region-intro">' + esc(region.intro) + '</p>' +
                    '<div class="progress-track"><span style="width:' + (progress.total ? progress.completed / progress.total * 100 : 0) + '%"></span></div>' +
                    '<ol class="project-list">';
                region.projects.forEach(function (project) { output += regionProjectHTML(regionId, project); });
                output += '</ol></div></article>';
            });
            output += '</div></section>';
        });
        $('#progressionMount').html(output);
    }

    function requirementList() {
        return Game.getCoronationRequirements().map(function (item) {
            return '<li class="' + (item.met ? 'is-met' : '') + '"><span>' + (item.met ? '✓' : '○') + '</span>' + esc(item.label) + '</li>';
        }).join('');
    }

    function stageCard(stage, index, type) {
        var s = state();
        var map = type === 'dyson' ? s.dysonStages : s.throneStages;
        var stages = type === 'dyson' ? C.dysonStages : C.throneStages;
        var completed = !!map[stage.id];
        var prior = index === 0 || !!map[stages[index - 1].id];
        var available = type === 'dyson' ? (s.flags.stargateActive && s.researchedTechs.dysonSwarm) : s.unlockedEras.universal;
        var affordable = Game.canAfford(stage.cost);
        return '<article class="mega-stage ' + (completed ? 'is-complete' : '') + '">' +
            '<div class="stage-number">' + (completed ? '✓' : (index + 1)) + '</div><div class="stage-copy"><h4>' + esc(stage.name) + '</h4><p>' + esc(stage.desc) + '</p>' +
            (!completed ? '<div class="cost-list">' + costHTML(stage.cost) + '</div>' : '<span class="completion-mark">工程完成</span>') + '</div>' +
            (!completed ? '<button type="button" class="button button-primary" data-' + type + '-stage="' + index + '" ' + (available && prior && affordable ? '' : 'disabled') + '>建设阶段</button>' : '') +
        '</article>';
    }

    function renderEngineering() {
        var s = state();
        var output = sectionHeading('帝国超级工程：分阶段建造星门、戴森球与宇宙凤座。', '戴森球 ' + s.dysonSpheres + ' 座') +
            '<section class="engineering-overview"><div class="stargate-orb ' + (s.flags.stargateActive ? 'is-active' : '') + '"><span></span><strong>' + (s.flags.stargateActive ? '皇家星门运行中' : '皇家星门未激活') + '</strong></div><ul class="requirement-list">' + requirementList() + '</ul></section>' +
            '<section class="mega-project"><div class="subsection-heading"><div><span class="eyebrow">太阳恒星研究中心</span><h3>太阳戴森球</h3><p>建成至少一座，才有资格铸造宇宙凤座。</p></div></div><div class="stage-list">';
        C.dysonStages.forEach(function (stage, index) { output += stageCard(stage, index, 'dyson'); });
        output += '</div></section><section class="mega-project throne-project"><div class="subsection-heading"><div><span class="eyebrow">四阶段终极工程</span><h3>宇宙凤座</h3><p>' + (s.unlockedEras.universal ? '银河条件完备，凤座工程已经开放。' : '满足星门、戴森球、十二星系与六阵营条件后开放。') + '</p></div><div class="stat-pill">预计暗物质 +' + Game.getDarkMatterGain() + '</div></div><div class="stage-list">';
        C.throneStages.forEach(function (stage, index) { output += stageCard(stage, index, 'throne'); });
        output += '</div></section>';
        $('#tab-engineering').html(output);
    }

    function solarTrack() {
        var s = state();
        var ids = C.regionOrder.slice(C.regionOrder.indexOf('moon'));
        return '<div class="solar-track">' + ids.map(function (id) {
            var region = C.regions[id];
            return '<div class="solar-stop ' + (s.completedRegions[id] ? 'is-complete' : (s.unlockedRegions[id] ? 'is-open' : '')) + '"><span></span><strong>' + esc(region.name) + '</strong></div>';
        }).join('') + '</div>';
    }

    function starCard(index) {
        var s = state();
        var star = Game.getStarCatalog()[index];
        var factionId = star.factionId;
        var faction = C.factions[factionId];
        var controlled = !!s.controlledStars[index];
        var cost = Game.getFleetCost(index);
        var affordable = Game.canAfford(cost);
        return '<article class="star-card ' + (controlled ? 'is-controlled' : '') + '" style="--faction:' + esc(faction.color) + '">' +
            '<div class="star-visual"><span></span><i></i></div><div class="star-copy"><span class="eyebrow">距太阳 ' + star.distance.toFixed(2) + ' 光年 · ' + star.planets + '颗行星</span><h4>' + esc(star.name) + '</h4><p>' + esc(faction.name) + ' · 矿产：' + esc(Game.getResourceName(star.resource1)) + '、' + esc(Game.getResourceName(star.resource2)) + '</p>' +
            (controlled ? '<span class="completion-mark">已纳入银河疆域</span>' : '<div class="cost-list">' + costHTML(cost) + '</div>') + '</div>' +
            (!controlled ? '<button type="button" class="button button-primary" data-control-star="' + index + '" ' + (affordable && s.researchedTechs.imperialFleet ? '' : 'disabled') + '>缔结星系协约</button>' : '') +
        '</article>';
    }

    function renderStars() {
        var s = state();
        var factionIds = Object.keys(C.factions);
        var counts = Game.getFactionCounts();
        var indices = C.starNames.map(function (_, index) { return index; });
        var pageSize = 12;
        var pageCount;
        var output = sectionHeading('星图：探索太阳系与恒星系统，扩张银河疆域。', '受控星系 ' + Game.getControlledStarCount() + '／' + C.starNames.length) + solarTrack();

        if (!s.flags.stargateActive) {
            output += '<div class="empty-state large"><strong>银河坐标尚未稳定</strong><p>推进至先驱者空间遗迹，并在太阳恒星研究中心激活皇家星门。</p></div>';
            $('#tab-stars').html(output);
            return;
        }

        output += '<section class="faction-summary">';
        factionIds.forEach(function (id) {
            output += '<button type="button" class="faction-card ' + (ui.faction === id ? 'is-selected' : '') + '" data-faction-filter="' + esc(id) + '" style="--faction:' + esc(C.factions[id].color) + '"><span></span><strong>' + esc(C.factions[id].name) + '</strong><small>' + counts[id] + ' 个受控星系</small></button>';
        });
        output += '</section><div class="star-toolbar"><div class="segmented"><button type="button" data-faction-filter="all" class="' + (ui.faction === 'all' ? 'is-active' : '') + '">全部阵营</button></div><p>银河控制以舰队护航、贸易协议和文明臣服度表现。</p></div>';

        if (ui.faction !== 'all') indices = indices.filter(function (index) { return Game.getStarCatalog()[index].factionId === ui.faction; });
        pageCount = Math.max(1, Math.ceil(indices.length / pageSize));
        ui.starPage = Math.max(0, Math.min(ui.starPage, pageCount - 1));
        output += '<div class="star-list">';
        indices.slice(ui.starPage * pageSize, (ui.starPage + 1) * pageSize).forEach(function (index) { output += starCard(index); });
        output += '</div><div class="pagination"><button type="button" class="button button-quiet" data-star-page="prev" ' + (ui.starPage === 0 ? 'disabled' : '') + '>上一页</button><span>第 ' + (ui.starPage + 1) + '／' + pageCount + ' 页</span><button type="button" class="button button-quiet" data-star-page="next" ' + (ui.starPage + 1 >= pageCount ? 'disabled' : '') + '>下一页</button></div>';
        $('#tab-stars').html(output);
    }

    function legacyCard(id, name, desc, limit) {
        var s = state();
        var level = Number(s.legacy.upgrades[id]) || 0;
        var cost = Game.getLegacyUpgradeCost(id);
        return '<article class="data-card"><div class="facility-heading"><div><span class="eyebrow">永久遗产</span><h4>' + esc(name) + '</h4></div><span class="count-badge">' + level + '／' + limit + '级</span></div><p>' + esc(desc) + '</p><div class="cost-list"><span class="cost-chip ' + (s.legacy.darkMatter >= cost ? 'is-ready' : 'is-missing') + '">暗物质结晶 ' + format(s.legacy.darkMatter) + '／' + cost + '</span></div><button type="button" class="button button-primary button-block" data-legacy-upgrade="' + id + '" ' + (level >= limit || s.legacy.darkMatter < cost ? 'disabled' : '') + '>强化遗产</button></article>';
    }

    function renderTimeline() {
        var s = state();
        var output = sectionHeading('时间线：加冕后重启，并继承暗物质与永久遗产。', '暗物质结晶 ' + format(s.legacy.darkMatter)) +
            '<section class="timeline-hero"><div><span class="eyebrow">第' + (s.legacy.timeline + 1) + '条时间线</span><h3>' + (s.coronated ? '宇宙加冕已经完成' : '尚未抵达宇宙凤座') + '</h3><p>累计加冕 ' + s.legacy.coronations + ' 次；本时间线生产倍率 ' + Game.getProductionMultiplier().toFixed(2) + ' 倍。首次重启后基础速度至少提升百分之五十。</p></div><button type="button" class="button button-coronation" data-restart-timeline ' + (s.coronated ? '' : 'disabled') + '>重启时间线</button></section>' +
            '<section><div class="subsection-heading"><div><span class="eyebrow">跨越兴衰的永久馈赠</span><h3>时间线遗产</h3></div></div><div class="card-grid">' +
                legacyCard('production', '跨线工业记忆', '每级令所有自动生产提高百分之二十五。', 12) +
                legacyCard('manual', '御前采办手册', '每级令手动采办提高百分之五十。', 10) +
                legacyCard('research', '皇家档案索引', '每级降低科研成本百分之八，最高降低一半。', 6) +
                legacyCard('fleet', '星舰旧航路', '每级降低星系协约远征成本百分之八。', 6) +
                legacyCard('offline', '离线督办', '每级提高离线生产收益百分之五；离线结算仍以二十四小时为上限。', 8) +
            '</div></section><section class="archive-section"><div class="subsection-heading"><div><span class="eyebrow">永久保留</span><h3>剧情档案</h3></div></div><ol class="archive-list">';
        if (!s.archive.length) output += '<li><span>未有记录</span><p>第一条记录会从碎玉轩项目完成后写入。</p></li>';
        s.archive.slice(0, 30).forEach(function (entry) {
            output += '<li><span>' + esc(formatDate(entry.at)) + '</span><p>' + esc(entry.text) + '</p></li>';
        });
        output += '</ol></section>';
        $('#tab-timeline').html(output);
    }

    function renderAchievements() {
        var s = state();
        var completed = C.achievements.filter(function (item) { return !!s.achievements[item.id]; }).length;
        var output = sectionHeading('成就：记录跨时间线功绩并提高加冕收益。', completed + '／' + C.achievements.length) + '<div class="achievement-grid">';
        C.achievements.forEach(function (achievement) {
            var done = !!s.achievements[achievement.id];
            output += '<article class="achievement-card ' + (done ? 'is-complete' : '') + '"><div class="achievement-seal">' + (done ? '成' : '未') + '</div><div><span class="eyebrow">' + (done ? '已达成 · ' + formatDate(s.achievements[achievement.id]) : '尚未达成') + '</span><h3>' + esc(achievement.name) + '</h3><p>' + esc(achievement.desc) + '</p></div></article>';
        });
        output += '</div>';
        $('#tab-achievements').html(output);
    }

    function renderSettings() {
        var s = state();
        var output = sectionHeading('设置与存档：管理自动存档、导入导出及显示选项。', '存档版本 1') +
            '<div class="settings-grid"><section class="settings-card"><h3>游戏设置</h3>' +
                '<label class="toggle-row"><span><strong>自动存档</strong><small>每三十秒保存一次</small></span><input type="checkbox" data-setting="autosave" ' + (s.settings.autosave ? 'checked' : '') + '><i></i></label>' +
                '<label class="toggle-row"><span><strong>紧凑数字</strong><small>使用万、亿、万亿显示大数</small></span><input type="checkbox" data-setting="compactNumbers" ' + (s.settings.compactNumbers ? 'checked' : '') + '><i></i></label>' +
                '<label class="toggle-row"><span><strong>减少动效</strong><small>关闭星光与主题过渡</small></span><input type="checkbox" data-setting="reduceMotion" ' + (s.settings.reduceMotion ? 'checked' : '') + '><i></i></label>' +
                '<button type="button" class="button button-primary button-block" data-save-now>立即保存</button></section>' +
            '<section class="settings-card"><h3>导入与导出</h3><p>导入前会校验“甄嬛公司”产品标识和版本；任何不兼容文本都不会改变现有存档。</p><p>存档文本框固定在页面底部，切换功能页时也不会丢失尚未导入的文本。</p><div class="button-row"><button type="button" class="button button-quiet" data-export>导出到下方文本框</button><button type="button" class="button button-primary" data-import>校验并导入</button></div></section>' +
            '<section class="settings-card"><h3>开源与衍生作品说明</h3><p>本项目基于开源增量游戏 Space Company 改造，并依许可证保留作者署名；主题、中文内容与清宫科幻视觉均为重新创作。</p><p>不使用电视剧截图、演员肖像、台词录音、官方音乐或官方标识。</p><div class="link-list"><a href="LICENCE.txt" target="_blank" rel="noopener">查看许可证</a><a href="DERIVATIVE_NOTICE.md" target="_blank" rel="noopener">查看衍生使用说明</a><a href="https://github.com/sparticle999/SpaceCompany" target="_blank" rel="noopener">访问源项目代码仓库</a></div></section>' +
            '<section class="settings-card danger-card"><h3>删除本产品存档</h3><p>只删除 <code>zhenhuanCompany.save.v1</code>，不会接触浏览器中的其他游戏数据。</p><button type="button" class="button button-danger button-block" data-delete-save>删除并新建时间线</button></section></div>';
        $('#tab-settings').html(output);
    }

    function renderActive() {
        renderHeader();
        switch (ui.tab) {
        case 'resources': renderResources(); break;
        case 'tech': renderTechnology(); break;
        case 'territory': renderTerritory(); break;
        case 'engineering': renderEngineering(); break;
        case 'stars': renderStars(); break;
        case 'timeline': renderTimeline(); break;
        case 'achievements': renderAchievements(); break;
        case 'settings': renderSettings(); break;
        }
    }

    function renderAll() {
        renderHeader();
        renderResources();
        renderTechnology();
        if (Game.isTabUnlocked('territory')) renderTerritory();
        else $('#progressionMount').empty();
        if (Game.isTabUnlocked('engineering')) renderEngineering();
        else $('#tab-engineering').empty();
        if (Game.isTabUnlocked('stars')) renderStars();
        else $('#tab-stars').empty();
        if (Game.isTabUnlocked('timeline')) renderTimeline();
        else $('#tab-timeline').empty();
        renderAchievements();
        renderSettings();
    }

    function refreshNumbers() {
        var s = state();
        var rates = Game.getProductionRates();
        $('[data-resource-amount]').each(function () {
            var id = $(this).attr('data-resource-amount');
            $(this).text(format(s.resources[id] || 0));
        });
        $('[data-resource-rate]').each(function () {
            var id = $(this).attr('data-resource-rate');
            var rate = rates[id] || 0;
            $(this).text((rate >= 0 ? '+' : '') + format(rate) + '／秒').toggleClass('negative', rate < 0);
        });
        $('[data-resource-capacity]').each(function () {
            var id = $(this).attr('data-resource-capacity');
            $(this).text(format(Game.getResourceCapacity(id)));
        });
        $('[data-storage-current]').each(function () {
            var id = $(this).attr('data-storage-current');
            $(this).text(format(s.resources[id] || 0));
        });
        $('[data-storage-progress]').each(function () {
            var id = $(this).attr('data-storage-progress');
            var capacity = Game.getResourceCapacity(id);
            var progress = capacity > 0 ? Math.min(100, Math.floor((Number(s.resources[id]) || 0) / capacity * 100)) : 0;
            $(this).css('width', progress + '%');
        });
        $('[data-upgrade-storage]').each(function () {
            var id = $(this).attr('data-upgrade-storage');
            var capacity = Game.getResourceCapacity(id);
            $(this).prop('disabled', (Number(s.resources[id]) || 0) < capacity || capacity >= Number.MAX_SAFE_INTEGER);
        });
        $('[data-cost-resource]').each(function () {
            var chip = $(this);
            var id = chip.attr('data-cost-resource');
            var required = Number(chip.attr('data-cost-required')) || 0;
            var current = Number(s.resources[id]) || 0;
            chip.text(Game.getResourceName(id) + ' ' + format(current) + '／' + format(required))
                .toggleClass('is-ready', current >= required)
                .toggleClass('is-missing', current < required);
        });
        $('[data-building-card]').each(function () {
            var card = $(this);
            var id = card.attr('data-building-card');
            var amount = ui.buyAmount === 'max' ? Game.maxAffordableBuildings(id) : Number(ui.buyAmount);
            var cost = Game.getBuildingCost(id, Math.max(1, amount || 1));

            if (ui.buyAmount === 'max') {
                card.find('[data-cost-resource]').each(function () {
                    var chip = $(this);
                    var resourceId = chip.attr('data-cost-resource');
                    var required = Number(cost[resourceId]) || 0;
                    var current = Number(s.resources[resourceId]) || 0;
                    chip.attr('data-cost-required', required)
                        .text(Game.getResourceName(resourceId) + ' ' + format(current) + '／' + format(required))
                        .toggleClass('is-ready', current >= required)
                        .toggleClass('is-missing', current < required);
                });
            }
            card.find('[data-buy-building]').prop('disabled', !(amount > 0 && Game.canAfford(cost)));
        });
        $('[data-production-multiplier]').text('×' + Game.getProductionMultiplier().toFixed(2));
    }

    function showToast(message, kind) {
        var container = $('#toastRegion');
        var toast = $('<div class="toast"></div>').addClass('toast-' + (kind || 'info')).text(message);
        container.append(toast);
        global.setTimeout(function () { toast.addClass('is-visible'); }, 10);
        global.setTimeout(function () {
            toast.removeClass('is-visible');
            global.setTimeout(function () { toast.remove(); }, 250);
        }, kind === 'achievement' ? 5000 : 3200);
    }

    function showCoronation(payload) {
        var modal = $('#coronationModal');
        modal.find('[data-coronation-gain]').text(payload.darkMatter);
        modal.removeAttr('hidden');
        global.setTimeout(function () { modal.addClass('is-visible'); }, 20);
    }

    function closeCoronation() {
        var modal = $('#coronationModal');
        modal.removeClass('is-visible');
        global.setTimeout(function () { modal.attr('hidden', 'hidden'); }, 250);
    }

    function storySeal(id) {
        var region = C.regions[id];
        if (id === 'opening') return '启';
        return region && region.name ? region.name.charAt(0) : '诏';
    }

    function showNextStory() {
        var id;
        var story;
        var modal;
        if (activeStoryId || !storyQueue.length) return;
        id = storyQueue.shift();
        story = C.storyDialogs && C.storyDialogs[id];
        if (!story) {
            showNextStory();
            return;
        }
        modal = $('#storyModal');
        activeStoryId = id;
        storyReturnFocus = document.activeElement;
        modal.attr('data-story-id', id);
        modal.find('[data-story-seal]').text(storySeal(id));
        modal.find('[data-story-kicker]').text(story.kicker || '帝国纪事');
        modal.find('[data-story-title]').text(story.title);
        modal.find('[data-story-body]').text(story.body);
        modal.find('[data-close-story]').text(story.continueLabel || '继续经营');
        Game.markStoryDialogSeen(id);
        modal.removeAttr('hidden');
        document.body.classList.add('story-is-open');
        global.setTimeout(function () {
            modal.addClass('is-visible');
            modal.find('[data-close-story]').trigger('focus');
        }, 20);
    }

    function queueStory(id) {
        var alreadyQueued = storyQueue.indexOf(id) >= 0;
        if (!C.storyDialogs || !C.storyDialogs[id] || Game.hasSeenStoryDialog(id) || activeStoryId === id || alreadyQueued) return;
        storyQueue.push(id);
        showNextStory();
    }

    function queuePendingStories() {
        Game.getUnseenStoryDialogs().forEach(queueStory);
    }

    function closeStory() {
        var modal = $('#storyModal');
        var returnFocus = storyReturnFocus;
        var closingStoryId = activeStoryId;
        if (!activeStoryId) return;
        modal.removeClass('is-visible');
        global.setTimeout(function () {
            if (activeStoryId !== closingStoryId) return;
            activeStoryId = null;
            storyReturnFocus = null;
            modal.attr('hidden', 'hidden').removeAttr('data-story-id');
            document.body.classList.remove('story-is-open');
            if (returnFocus && document.contains(returnFocus) && typeof returnFocus.focus === 'function') returnFocus.focus();
            showNextStory();
        }, state().settings.reduceMotion ? 0 : 250);
    }

    function resetStoryQueue() {
        storyQueue = [];
        activeStoryId = null;
        storyReturnFocus = null;
        $('#storyModal').removeClass('is-visible').attr('hidden', 'hidden').removeAttr('data-story-id');
        document.body.classList.remove('story-is-open');
    }

    function bindEvents() {
        $(document).on('click', '[data-tab]', function () {
            var tab = $(this).attr('data-tab');
            if (!Game.isTabUnlocked(tab)) return;
            ui.tab = tab;
            renderActive();
            global.scrollTo({ top: 0, behavior: state().settings.reduceMotion ? 'auto' : 'smooth' });
        });

        $(document).on('click', '[data-resource-select]', function () {
            ui.selectedResource = $(this).attr('data-resource-select');
            renderResources();
        });
        $(document).on('click', '[data-gather]', function () {
            Game.manualGather($(this).attr('data-gather'));
            refreshNumbers();
        });
        $(document).on('click', '[data-trade]', function () {
            resultFeedback(Game.tradePalace($(this).attr('data-trade')));
            renderResources();
        });
        $(document).on('click', '[data-upgrade-storage]', function () {
            resultFeedback(Game.upgradeStorage($(this).attr('data-upgrade-storage')));
            renderResources();
        });
        $(document).on('click', '[data-buy-amount]', function () {
            var value = $(this).attr('data-buy-amount');
            ui.buyAmount = value === 'max' ? 'max' : Number(value);
            renderResources();
        });
        $(document).on('click', '[data-buy-building]', function () {
            resultFeedback(Game.buyBuilding($(this).attr('data-buy-building'), ui.buyAmount));
            renderResources();
            renderTechnology();
        });
        $(document).on('click', '[data-completed-techs-toggle]', function () {
            var eraId = $(this).attr('data-completed-techs-toggle');
            ui.expandedTechArchives[eraId] = !ui.expandedTechArchives[eraId];
            renderTechnology();
        });
        $(document).on('click', '[data-region-toggle]', function () {
            var regionId = $(this).attr('data-region-toggle');
            ui.expandedRegions[regionId] = !ui.expandedRegions[regionId];
            renderTerritory();
        });
        $(document).on('click', '[data-project]', function () {
            var parts = $(this).attr('data-project').split(':');
            var result = Game.progression.completeProject(parts[0], parts[1]);
            if (result && result.ok && result.regionCompleted) ui.expandedRegions[parts[0]] = false;
            resultFeedback(result);
            renderAll();
        });
        $(document).on('click', '[data-research]', function () {
            var techId = $(this).attr('data-research');
            var result = Game.researchTech(techId);
            if (result && result.ok && C.techs[techId]) ui.expandedTechArchives[C.techs[techId].era] = false;
            resultFeedback(result);
            renderHeader();
            renderTechnology();
            renderResources();
        });
        $(document).on('click', '[data-dyson-stage]', function () {
            resultFeedback(Game.completeDysonStage($(this).attr('data-dyson-stage')));
            renderEngineering();
        });
        $(document).on('click', '[data-throne-stage]', function () {
            resultFeedback(Game.completeThroneStage($(this).attr('data-throne-stage')));
            renderAll();
        });
        $(document).on('click', '[data-control-star]', function () {
            resultFeedback(Game.controlStar($(this).attr('data-control-star')));
            renderStars();
            renderEngineering();
        });
        $(document).on('click', '[data-faction-filter]', function () {
            ui.faction = $(this).attr('data-faction-filter');
            ui.starPage = 0;
            renderStars();
        });
        $(document).on('click', '[data-star-page]', function () {
            ui.starPage += $(this).attr('data-star-page') === 'next' ? 1 : -1;
            renderStars();
        });
        $(document).on('click', '[data-legacy-upgrade]', function () {
            resultFeedback(Game.buyLegacyUpgrade($(this).attr('data-legacy-upgrade')));
            renderTimeline();
        });
        $(document).on('click', '[data-restart-timeline]', function () {
            if (global.confirm('普通资源、建筑、科技、舰队、星系与超级工程将全部重置。确认开启新时间线？')) {
                resultFeedback(Game.restartTimeline());
                ui.tab = 'resources';
                ui.selectedResource = 'silverTael';
                resetDisclosureState();
                renderAll();
            }
        });
        $(document).on('change', '[data-setting]', function () {
            state().settings[$(this).attr('data-setting')] = this.checked;
            Game.save(true);
            renderHeader();
        });
        $(document).on('click', '[data-save-now]', function () { Game.save(false); });
        $(document).on('click', '[data-export]', function () { Game.export(); });
        $(document).on('click', '[data-import]', function () {
            if (Game.import()) {
                resetDisclosureState();
                renderAll();
            }
        });
        $(document).on('click', '[data-delete-save]', function () {
            if (global.confirm('确定删除甄嬛公司存档并回到碎玉轩吗？此操作不可撤销。')) {
                Game.deleteSave();
                ui.tab = 'resources';
                ui.selectedResource = 'silverTael';
                resetDisclosureState();
                renderAll();
            }
        });
        $(document).on('click', '[data-close-story]', closeStory);
        $(document).on('keydown', function (event) {
            if (event.key === 'Escape' && activeStoryId) closeStory();
        });
        $(document).on('click', '[data-close-coronation]', closeCoronation);
    }

    Game.ui = {
        state: ui,
        render: renderAll,
        renderActive: renderActive,
        refresh: refreshNumbers
    };

    $(function () {
        Game.start();
        bindEvents();
        renderAll();
        Game.subscribe(function (event) {
            if (event.type === 'notification') showToast(event.payload.message, event.payload.kind);
            if (event.type === 'coronation') showCoronation(event.payload);
            if (event.type === 'resourceUnlocked') renderResources();
            if (event.type === 'technology' && event.payload && C.techs[event.payload.id]) {
                ui.expandedTechArchives[C.techs[event.payload.id].era] = false;
                if (ui.tab === 'tech') renderTechnology();
            }
            if (event.type === 'progression' && event.payload && event.payload.regionCompleted) {
                ui.expandedRegions[event.payload.regionId] = false;
                if (ui.tab === 'territory') renderTerritory();
                queueStory(event.payload.regionId);
            }
            if (event.type === 'timelineRestart' || event.type === 'import' || event.type === 'reset') {
                resetStoryQueue();
                resetDisclosureState();
                renderAll();
                global.setTimeout(queuePendingStories, 0);
            } else if (event.type === 'era') renderAll();
            if (event.type === 'tick') {
                refreshNumbers();
                if (Date.now() - ui.lastDynamicRender > 1500 && ['tech', 'territory', 'engineering', 'stars'].indexOf(ui.tab) >= 0) {
                    ui.lastDynamicRender = Date.now();
                    renderActive();
                }
            }
        });
        $('#appLoading').addClass('is-hidden');
        $('#appShell').removeAttr('hidden');
        queuePendingStories();
    });
}(window, window.jQuery));
