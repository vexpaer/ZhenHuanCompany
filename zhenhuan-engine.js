(function (global) {
    'use strict';

    var Game = global.Game = global.Game || {};
    var C = global.ZHENHUAN_CONTENT;
    var SAVE_KEY = C.saveKey;
    var state = null;
    var buildingCatalog = {};
    var starCatalog = [];
    var listeners = [];
    var lastTick = Date.now();
    var autoSaveElapsed = 0;
    var tickHandle = null;

    function own(object, key) {
        return Object.prototype.hasOwnProperty.call(object, key);
    }

    function map() {
        return Object.create(null);
    }

    function copyMap(source) {
        var result = map();
        var key;
        if (!source || typeof source !== 'object') return result;
        for (key in source) {
            if (own(source, key)) result[key] = source[key];
        }
        return result;
    }

    function eraIndex(id) {
        var i;
        for (i = 0; i < C.eras.length; i++) {
            if (C.eras[i].id === id) return i;
        }
        return -1;
    }

    function eraData(id) {
        var index = eraIndex(id);
        return index >= 0 ? C.eras[index] : C.eras[0];
    }

    function getRegionIndex(id) {
        return C.regionOrder.indexOf(id);
    }

    function allRegionProjects() {
        var result = {};
        C.regionOrder.forEach(function (regionId) {
            C.regions[regionId].projects.forEach(function (project) {
                result[project.id] = { regionId: regionId, project: project };
            });
        });
        return result;
    }

    var projectCatalog = allRegionProjects();

    function initialState(preserved) {
        var resources = map();
        var unlockedResources = map();
        var unlockedEras = map();
        var unlockedRegions = map();
        var id;
        var result;

        for (id in C.resources) {
            if (own(C.resources, id)) resources[id] = 0;
        }

        (C.startingResources || ['silverTael', 'jewelry', 'palaceWood']).concat(C.startingSystemResources || []).forEach(function (resourceId) {
            unlockedResources[resourceId] = true;
        });
        unlockedEras.palace = true;
        unlockedRegions.suiyu = true;

        result = {
            identity: C.product,
            version: C.saveVersion,
            createdAt: Date.now(),
            lastSavedAt: Date.now(),
            currentEra: 'palace',
            currentRegion: 'suiyu',
            resources: resources,
            storageLevels: map(),
            unlockedResources: unlockedResources,
            unlockedEras: unlockedEras,
            unlockedRegions: unlockedRegions,
            completedRegions: map(),
            completedProjects: map(),
            researchedTechs: map(),
            availableTechs: map(),
            unlockedBuildings: map(),
            buildingCounts: map(),
            flags: map(),
            storyItems: map(),
            seenStoryDialogs: map(),
            controlledStars: map(),
            dysonStages: map(),
            dysonSpheres: 0,
            throneStages: map(),
            coronated: false,
            achievements: map(),
            archive: [],
            settings: {
                autosave: true,
                compactNumbers: true,
                reduceMotion: false
            },
            stats: {
                playSeconds: 0,
                manualActions: 0,
                totalProjects: 0,
                totalBuildings: 0
            },
            legacy: {
                darkMatter: 0,
                coronations: 0,
                timeline: 0,
                upgrades: { production: 0, manual: 0, research: 0, fleet: 0, offline: 0 }
            }
        };

        if (preserved) {
            result.achievements = copyMap(preserved.achievements);
            result.archive = Array.isArray(preserved.archive) ? preserved.archive.slice(0, 500) : [];
            result.settings = Object.assign(result.settings, preserved.settings || {});
            result.legacy = Object.assign(result.legacy, preserved.legacy || {});
            result.legacy.upgrades = Object.assign({ production: 0, manual: 0, research: 0, fleet: 0, offline: 0 }, (preserved.legacy && preserved.legacy.upgrades) || {});
        }

        return result;
    }

    function cloneForSave(value) {
        return JSON.parse(JSON.stringify(value));
    }

    function emit(type, payload) {
        var event = { type: type, payload: payload || {}, state: state };
        listeners.slice().forEach(function (listener) {
            try { listener(event); } catch (error) { global.console.error(error); }
        });
    }

    function notify(message, kind) {
        emit('notification', { message: message, kind: kind || 'info' });
    }

    function resourceName(id) {
        return C.resources[id] ? C.resources[id].name : id;
    }

    function resourceDescription(id) {
        var definition = C.resources[id];
        var legacyDefinition = Game.resourceData && Game.resourceData[id];
        if (definition && definition.desc) return definition.desc;
        if (legacyDefinition && legacyDefinition.desc) return legacyDefinition.desc;
        if (id === 'rocketFuel') return '由化工设施调配并灌装的推进剂，是运载火箭和皇家星舰远航的消耗品。';
        if (id === 'antimatter') return '封存在磁约束容器中的反物质，用于皇家星门、曲率航行和终极工程。';
        return '已经登记在帝国总库中的实体物资，可用于项目、科技和生产设施。';
    }

    function resourceAmount(id) {
        return Number(state.resources[id]) || 0;
    }

    function resourceCapacity(id) {
        var definition = C.resources[id];
        var level;
        var capacity;
        if (!definition) return 0;
        if (definition.storageMode === 'unlimited') return Infinity;
        level = Math.max(0, Math.floor(Number(state.storageLevels[id]) || 0));
        capacity = (Number(C.baseStorageCapacity) || 50) * Math.pow(2, level);
        return Math.min(Number.MAX_SAFE_INTEGER, capacity);
    }

    function storageUnlocked() {
        return Object.keys(state.researchedTechs).some(function (id) {
            return !!(C.techs[id] && C.techs[id].unlockStorage);
        });
    }

    function storageLevel(id) {
        if (!C.resources[id] || C.resources[id].storageMode === 'unlimited') return 0;
        return Math.max(0, Math.floor(Number(state.storageLevels[id]) || 0));
    }

    function storageUpgradeCost(id) {
        var result = {};
        if (!C.resources[id] || C.resources[id].storageMode === 'unlimited') return result;
        result[id] = resourceCapacity(id);
        return result;
    }

    function upgradeStorage(id) {
        var definition = C.resources[id];
        var currentCapacity;
        var nextCapacity;
        if (!definition) return { ok: false, code: 'unknown_resource', message: '未找到这项物资。' };
        if (definition.storageMode === 'unlimited') return { ok: false, code: 'unlimited', message: '这项物资无需扩建仓储。' };
        if (!state.unlockedResources[id]) return { ok: false, code: 'resource_locked', message: '这项物资尚未登记入库。' };
        if (!storageUnlocked()) return { ok: false, code: 'storage_locked', message: '请先研究库房扩建法。' };
        currentCapacity = resourceCapacity(id);
        nextCapacity = Math.min(Number.MAX_SAFE_INTEGER, currentCapacity * 2);
        if (nextCapacity <= currentCapacity) return { ok: false, code: 'storage_max', message: '这座库房已经无法继续扩建。' };
        if (resourceAmount(id) + 1e-9 < currentCapacity) {
            return { ok: false, code: 'storage_not_full', message: '须先将' + resourceName(id) + '装满至' + Game.formatNumber(currentCapacity) + '。' };
        }

        /* Space Company 的仓储升级会消耗整仓目标物资。显式清零可确保
         * 永久加成或浮点误差不会留下尾数。 */
        state.resources[id] = 0;
        state.storageLevels[id] = storageLevel(id) + 1;
        Game.save(true);
        emit('storage', { id: id, level: storageLevel(id), capacity: resourceCapacity(id) });
        notify(resourceName(id) + '库房扩建完成：库存已清空，容量提高至' + Game.formatNumber(resourceCapacity(id)) + '。', 'success');
        return { ok: true, code: 'storage_upgraded', message: resourceName(id) + '库房已经扩建。', level: storageLevel(id), capacity: resourceCapacity(id) };
    }

    function unlockResource(id) {
        var newlyUnlocked;
        if (!C.resources[id]) return false;
        newlyUnlocked = !state.unlockedResources[id];
        state.unlockedResources[id] = true;
        if (!own(state.resources, id)) state.resources[id] = 0;
        if (newlyUnlocked) emit('resourceUnlocked', { id: id });
        return newlyUnlocked;
    }

    function addResource(id, amount) {
        var next;
        if (!C.resources[id] || !isFinite(amount)) return 0;
        next = Math.max(0, Math.min(resourceCapacity(id), resourceAmount(id) + amount));
        state.resources[id] = next;
        return next;
    }

    function canAfford(cost, discount) {
        var id;
        var required;
        discount = discount == null ? 1 : discount;
        for (id in cost) {
            if (own(cost, id)) {
                required = Math.ceil((Number(cost[id]) || 0) * discount);
                if (resourceAmount(id) + 1e-9 < required) return false;
            }
        }
        return true;
    }

    function payCost(cost, discount) {
        var id;
        var required;
        discount = discount == null ? 1 : discount;
        if (!canAfford(cost, discount)) return false;
        for (id in cost) {
            if (own(cost, id)) {
                required = Math.ceil((Number(cost[id]) || 0) * discount);
                if (required > 0) addResource(id, -required);
            }
        }
        return true;
    }

    function unlockEraInternal(id) {
        var target = eraIndex(id);
        if (target < 0) return false;
        state.unlockedEras[id] = true;
        if (target > eraIndex(state.currentEra)) state.currentEra = id;
        emit('era', { id: id });
        return true;
    }

    function applyReward(reward, replaying) {
        var id;
        reward = reward || {};

        if (reward.era) unlockEraInternal(reward.era);
        if (reward.flag) state.flags[reward.flag] = true;
        if (reward.storyItem && !state.storyItems[reward.storyItem]) state.storyItems[reward.storyItem] = 1;
        if (reward.tech) state.availableTechs[reward.tech] = true;
        (reward.buildings || []).forEach(function (buildingId) { state.unlockedBuildings[buildingId] = true; });
        (reward.unlockResources || []).forEach(function (resourceId) {
            if (unlockResource(resourceId) && !replaying) notify('新物资已开放：' + resourceName(resourceId), 'success');
        });

        if (reward.resources) {
            for (id in reward.resources) {
                if (own(reward.resources, id) && !replaying) addResource(id, Number(reward.resources[id]) || 0);
            }
        }

        if (reward.archive && !replaying) {
            state.archive.unshift({ at: Date.now(), era: state.currentEra, text: reward.archive });
            state.archive = state.archive.slice(0, 500);
        }
    }

    function projectComplete(projectId) {
        var item = projectCatalog[projectId];
        return !!(item && state.completedProjects[item.regionId] && state.completedProjects[item.regionId][projectId]);
    }

    function regionComplete(regionId) {
        return !!state.completedRegions[regionId];
    }

    function projectRequirementsMet(regionId, project) {
        var requirements = project.requires || [];
        var completed = state.completedProjects[regionId] || {};
        return requirements.every(function (id) { return !!completed[id]; }) &&
            (!project.requiresTech || !!state.researchedTechs[project.requiresTech]) &&
            Object.keys(project.cost || {}).every(function (resourceId) {
                return Number(project.cost[resourceId]) <= 0 || !!state.unlockedResources[resourceId];
            });
    }

    function completeProject(regionId, projectId, replaying) {
        var region = C.regions[regionId];
        var project;
        var regionMap;
        var allComplete;
        var nextIndex;
        if (!region) return { ok: false, code: 'unknown_region', message: '未找到这个地区。' };
        project = region.projects.filter(function (item) { return item.id === projectId; })[0];
        if (!project) return { ok: false, code: 'unknown_project', message: '未找到这个项目。' };
        if (!state.unlockedRegions[regionId] || !state.unlockedEras[region.era]) return { ok: false, code: 'region_locked', message: '该地区尚未解锁。' };
        regionMap = state.completedProjects[regionId] || (state.completedProjects[regionId] = map());
        if (regionMap[projectId]) return { ok: false, code: 'already_completed', message: '该项目已经完成。' };
        if (!projectRequirementsMet(regionId, project)) return { ok: false, code: 'requirements', message: '请先完成前置项目。' };
        if (!replaying && !payCost(project.cost || {})) return { ok: false, code: 'insufficient', message: '实体物资不足，生产或采办后再来。' };

        regionMap[projectId] = true;
        state.currentRegion = regionId;
        state.stats.totalProjects += 1;
        applyReward(project.reward, !!replaying);

        allComplete = region.projects.every(function (item) { return !!regionMap[item.id]; });
        if (allComplete) {
            state.completedRegions[regionId] = true;
            nextIndex = getRegionIndex(regionId) + 1;
            if (nextIndex < C.regionOrder.length) {
                if (state.unlockedEras[C.regions[C.regionOrder[nextIndex]].era]) {
                    state.unlockedRegions[C.regionOrder[nextIndex]] = true;
                    state.currentRegion = C.regionOrder[nextIndex];
                }
            }
        }

        if (!replaying) {
            checkAchievements();
            Game.save(true);
            emit('progression', { regionId: regionId, projectId: projectId, regionCompleted: allComplete });
            notify(allComplete ? region.name + '全部项目完成，下一处疆域已经开放。' : project.name + '已经完成。', 'success');
        }
        return { ok: true, code: 'completed', message: project.name + '已经完成。', regionCompleted: allComplete };
    }

    function progressionSnapshot() {
        return {
            currentEra: state.currentEra,
            currentRegion: state.currentRegion,
            unlockedEras: copyMap(state.unlockedEras),
            unlockedRegions: copyMap(state.unlockedRegions),
            completedRegions: copyMap(state.completedRegions),
            completedProjects: cloneForSave(state.completedProjects),
            flags: copyMap(state.flags),
            storyItems: copyMap(state.storyItems)
        };
    }

    function storyDialogExists(id) {
        return !!(C.storyDialogs && C.storyDialogs[id]);
    }

    function storyDialogSeen(id) {
        return !!(state && state.seenStoryDialogs[id]);
    }

    function markStoryDialogSeen(id) {
        if (!state || !storyDialogExists(id)) return false;
        if (state.seenStoryDialogs[id]) return true;
        state.seenStoryDialogs[id] = true;
        if (typeof Game.save === 'function') Game.save(true);
        return true;
    }

    function unseenStoryDialogIds() {
        var ids = ['opening'].concat(C.regionOrder || []);
        return ids.filter(function (id) {
            if (!storyDialogExists(id) || storyDialogSeen(id)) return false;
            return id === 'opening' || regionComplete(id);
        });
    }

    function normaliseProductionRates(source) {
        var result = {};
        Object.keys(source || {}).forEach(function (resourceId) {
            var rate = Number(source[resourceId]) || 0;
            if (rate > 0) result[resourceId] = Math.max(1, Math.ceil(rate));
            else if (rate < 0) result[resourceId] = -Math.max(1, Math.ceil(Math.abs(rate)));
            else result[resourceId] = 0;
        });
        return result;
    }

    function initialiseCatalog() {
        var original = Game.buildingData || {};
        var originalStars = Object.keys(Game.starData || {}).map(function (id) { return Game.starData[id]; });
        var factionIds = Object.keys(C.factions);
        var resourceEra;

        Object.keys(C.palaceBuildings).forEach(function (id) {
            buildingCatalog[id] = Object.assign({ id: id, costGrowth: 1.17 }, C.palaceBuildings[id]);
        });

        Object.keys(original).forEach(function (id) {
            var source = original[id];
            var tierMatch = id.match(/T(\d+)$/);
            var tier = tierMatch ? Number(tierMatch[1]) : 1;
            if (C.palaceBuildings[id]) return;
            if (!source || !source.resource || !C.resources[source.resource]) return;
            resourceEra = C.resources[source.resource].era;
            buildingCatalog[id] = {
                id: id,
                name: source.name,
                desc: source.desc,
                resource: source.resource,
                rps: Object.assign({}, source.resourcePerSecond || {}),
                cost: Object.assign({}, source.cost || {}),
                tier: tier,
                era: resourceEra,
                costGrowth: 1.15
            };
        });

        buildingCatalog.antimatterT1 = {
            id: 'antimatterT1', name: '星际反物质工厂', desc: '用恒星采集器供能，在真空磁阱中成批封装反物质。', resource: 'antimatter', tier: 5, era: 'interstellar', costGrowth: 1.18,
            rps: { energy: -5000, plasma: -12, antimatter: 4 }, cost: { titanium: 800000, silicon: 700000, plasma: 30000, science: 1200000 }
        };
        buildingCatalog.antimatterT2 = {
            id: 'antimatterT2', name: '恒星反物质环', desc: '环绕恒星捕获高能粒子并直接灌装反物质容器。', resource: 'antimatter', tier: 6, era: 'universal', costGrowth: 1.2,
            rps: { energy: -25000, plasma: -60, antimatter: 32 }, cost: { meteorite: 6000000, titanium: 4000000, plasma: 400000, science: 12000000 }
        };
        buildingCatalog.plasmaRoyal = {
            id: 'plasmaRoyal', name: '皇家等离子约束院', desc: '将聚变设施产生的高温等离子体封装为标准核心。', resource: 'plasma', tier: 5, era: 'interstellar', costGrowth: 1.18,
            rps: { energy: -3000, hydrogen: -30, plasma: 3 }, cost: { titanium: 500000, silicon: 450000, helium: 250000, science: 900000 }
        };

        Object.keys(buildingCatalog).forEach(function (id) {
            buildingCatalog[id].rps = normaliseProductionRates(buildingCatalog[id].rps);
        });

        starCatalog = C.starNames.map(function (name, index) {
            var source = originalStars[index] || {};
            var first = String(source.resource1 || 'Meteorite').toLowerCase();
            var second = String(source.resource2 || 'Hydrogen').toLowerCase();
            return {
                index: index,
                name: name,
                distance: Number(source.distance) || (4.3 + index * 0.19),
                planets: Number(source.planets) || 1,
                factionId: factionIds[index % factionIds.length],
                sourceFactionId: source.factionId || '',
                resource1: C.resources[first] ? first : 'meteorite',
                resource2: C.resources[second] ? second : 'hydrogen',
                stats: Object.assign({ power: 30, defense: 20, speed: 5 }, source.stats || {})
            };
        });
    }

    function buildingRequiredEra(definition) {
        var tierEra = { 1: 'earth', 2: 'earth', 3: 'solar', 4: 'interstellar', 5: 'interstellar', 6: 'universal' };
        var base = eraIndex(definition.era);
        var tier = eraIndex(tierEra[definition.tier] || definition.era);
        return C.eras[Math.max(base, tier, 0)].id;
    }

    function maxUnlockedRegionIndex() {
        var max = 0;
        C.regionOrder.forEach(function (id, index) {
            if (state.unlockedRegions[id]) max = Math.max(max, index);
        });
        return max;
    }

    function buildingAvailable(id) {
        var definition = buildingCatalog[id];
        var requiredEra;
        if (!definition || !state.unlockedResources[definition.resource]) return false;
        if (!Object.keys(definition.cost || {}).every(function (resourceId) {
            return Number(definition.cost[resourceId]) <= 0 || !!state.unlockedResources[resourceId];
        })) return false;
        if (definition.unlockRegion) return maxUnlockedRegionIndex() >= getRegionIndex(definition.unlockRegion);
        if (state.unlockedBuildings[id]) return true;
        requiredEra = buildingRequiredEra(definition);
        if (!state.unlockedEras[requiredEra]) return false;
        if (definition.resource === 'rocketFuel' && !state.unlockedRegions.spaceCenter) return false;
        if (definition.tier === 2 && !state.researchedTechs.automation && !state.unlockedEras.solar) return false;
        if (definition.tier === 5 && controlledStarCount() < 3 && id !== 'antimatterT1' && id !== 'plasmaRoyal') return false;
        return true;
    }

    function scaledBuildingCost(id, amount) {
        var definition = buildingCatalog[id];
        var owned = Number(state.buildingCounts[id]) || 0;
        var growth = definition.costGrowth || 1.15;
        var result = {};
        var key;
        var multiplier;
        amount = Math.max(1, Math.floor(amount || 1));
        multiplier = Math.pow(growth, owned) * (Math.pow(growth, amount) - 1) / (growth - 1);
        for (key in definition.cost) {
            if (own(definition.cost, key) && Number(definition.cost[key]) > 0) result[key] = Math.ceil(Number(definition.cost[key]) * multiplier);
        }
        return result;
    }

    function maxAffordableBuildings(id, ceiling) {
        var low = 0;
        var high = 1;
        ceiling = ceiling || 100000;
        while (high < ceiling && canAfford(scaledBuildingCost(id, high))) high *= 2;
        high = Math.min(high, ceiling);
        while (low < high) {
            var middle = Math.ceil((low + high) / 2);
            if (canAfford(scaledBuildingCost(id, middle))) low = middle;
            else high = middle - 1;
        }
        return low;
    }

    function buyBuilding(id, amount) {
        var definition = buildingCatalog[id];
        var cost;
        if (!definition || !buildingAvailable(id)) return { ok: false, message: '该设施尚未解锁。' };
        if (amount === 'max') amount = maxAffordableBuildings(id);
        amount = Math.max(1, Math.floor(Number(amount) || 1));
        cost = scaledBuildingCost(id, amount);
        if (!payCost(cost)) return { ok: false, message: '建造所需物资不足。' };
        state.buildingCounts[id] = (Number(state.buildingCounts[id]) || 0) + amount;
        state.stats.totalBuildings += amount;
        checkAchievements();
        emit('building', { id: id, amount: amount });
        return { ok: true, message: '已建造' + definition.name + ' × ' + amount + '。' };
    }

    function productionMultiplier() {
        var techBonus = Object.keys(state.researchedTechs).filter(function (id) { return state.researchedTechs[id]; }).length * 0.03;
        var starBonus = controlledStarCount() * 0.02;
        return 1 + state.legacy.coronations * 0.5 + state.legacy.upgrades.production * 0.25 + techBonus + starBonus;
    }

    function simulateProduction(seconds) {
        var multiplier = productionMultiplier();
        Object.keys(buildingCatalog).forEach(function (id) {
            var count = Number(state.buildingCounts[id]) || 0;
            var definition = buildingCatalog[id];
            var efficiency = 1;
            var resourceId;
            var rate;
            if (!count) return;
            for (resourceId in definition.rps) {
                if (own(definition.rps, resourceId) && definition.rps[resourceId] < 0) {
                    rate = -definition.rps[resourceId] * count * seconds;
                    if (rate > 0) efficiency = Math.min(efficiency, resourceAmount(resourceId) / rate);
                }
            }
            efficiency = Math.max(0, Math.min(1, efficiency));
            for (resourceId in definition.rps) {
                if (!own(definition.rps, resourceId)) continue;
                rate = definition.rps[resourceId] * count * seconds * efficiency;
                if (rate > 0) rate *= multiplier;
                addResource(resourceId, rate);
            }
        });
    }

    function aggregateRates() {
        var rates = map();
        var multiplier = productionMultiplier();
        Object.keys(buildingCatalog).forEach(function (id) {
            var count = Number(state.buildingCounts[id]) || 0;
            var definition = buildingCatalog[id];
            if (!count) return;
            Object.keys(definition.rps).forEach(function (resourceId) {
                var value = definition.rps[resourceId] * count;
                if (value > 0) value *= multiplier;
                rates[resourceId] = (rates[resourceId] || 0) + value;
            });
        });
        return rates;
    }

    function techAvailable(id) {
        var technology = C.techs[id];
        if (!technology || !state.unlockedEras[technology.era]) return false;
        if (technology.requiresProject && !projectComplete(technology.requiresProject)) return false;
        if (!(technology.requires || []).every(function (required) { return !!state.researchedTechs[required]; })) return false;
        return Object.keys(technology.cost || {}).every(function (resourceId) {
            return Number(technology.cost[resourceId]) <= 0 || !!state.unlockedResources[resourceId];
        });
    }

    function researchDiscount() {
        return Math.max(0.5, 1 - state.legacy.upgrades.research * 0.08);
    }

    function researchTech(id) {
        var technology = C.techs[id];
        if (!technology || !techAvailable(id)) return { ok: false, message: '这项科技的前置条件尚未满足。' };
        if (state.researchedTechs[id]) return { ok: false, message: '这项科技已经完成。' };
        if (!payCost(technology.cost, researchDiscount())) return { ok: false, message: '科研物资不足。' };
        state.researchedTechs[id] = true;
        (technology.unlockResources || []).forEach(function (resourceId) {
            if (unlockResource(resourceId)) notify('科技已开放新物资：' + resourceName(resourceId), 'success');
        });
        checkAchievements();
        emit('technology', { id: id });
        notify(technology.name + '研究完成。', 'success');
        return { ok: true, message: technology.name + '研究完成。' };
    }

    function tabUnlocked(id) {
        var hasTerritoryTech;
        if (!state) return id === 'resources' || id === 'tech' || id === 'achievements' || id === 'settings';
        if (id === 'resources' || id === 'tech' || id === 'achievements' || id === 'settings') return true;
        if (id === 'stars') return !!state.flags.rocketLaunched;
        if (id === 'engineering') return !!state.unlockedEras.solar;
        if (id === 'timeline') return !!state.coronated || Number(state.legacy.coronations) > 0;
        if (id === 'territory') {
            hasTerritoryTech = Object.keys(state.researchedTechs).some(function (techId) {
                return C.techs[techId] && (C.techs[techId].unlockTabs || []).indexOf('territory') >= 0;
            });
            return hasTerritoryTech || Number(state.stats.totalProjects) > 0;
        }
        return false;
    }

    function controlledStarCount() {
        return Object.keys(state.controlledStars).filter(function (id) { return !!state.controlledStars[id]; }).length;
    }

    function factionCounts() {
        var result = map();
        var ids = Object.keys(C.factions);
        ids.forEach(function (id) { result[id] = 0; });
        Object.keys(state.controlledStars).forEach(function (index) {
            var star = starCatalog[Number(index)];
            if (state.controlledStars[index] && star) result[star.factionId] += 1;
        });
        return result;
    }

    function representedFactionCount() {
        var counts = factionCounts();
        return Object.keys(counts).filter(function (id) { return counts[id] > 0; }).length;
    }

    function fleetCost(index) {
        var step = Number(index) + 1;
        var discount = Math.max(0.55, 1 - state.legacy.upgrades.fleet * 0.08);
        return {
            rocketFuel: Math.ceil(180000 * Math.pow(step, 1.12) * discount),
            antimatter: Math.ceil(18000 * Math.pow(step, 1.08) * discount),
            titanium: Math.ceil(120000 * Math.pow(step, 1.1) * discount),
            science: Math.ceil(500000 * Math.pow(step, 1.1) * discount)
        };
    }

    function controlStar(index) {
        var star;
        var name;
        index = Number(index);
        if (!state.flags.stargateActive) return { ok: false, message: '皇家星门尚未激活。' };
        if (!state.researchedTechs.imperialFleet) return { ok: false, message: '请先完成皇家星舰舰队科技。' };
        star = starCatalog[index];
        if (!star) return { ok: false, message: '未找到该恒星系统。' };
        if (state.controlledStars[index]) return { ok: false, message: '该星系已经纳入疆域。' };
        if (!payCost(fleetCost(index))) return { ok: false, message: '舰队远征物资不足。' };
        state.controlledStars[index] = true;
        name = star.name;
        addResource('science', 300000 * (index + 1));
        addResource('antimatter', 6000 * (index + 1));
        state.archive.unshift({ at: Date.now(), era: 'interstellar', text: name + '与皇家星舰签署星系协约，' + C.factions[star.factionId].name + '的使团随舰抵达。' });
        checkUniversalUnlock();
        checkAchievements();
        emit('star', { index: index });
        notify(name + '已纳入银河疆域。', 'success');
        return { ok: true, message: name + '已纳入银河疆域。' };
    }

    function stagesCompleted(stageMap, stages) {
        var count = 0;
        stages.forEach(function (stage) { if (stageMap[stage.id]) count++; });
        return count;
    }

    function completeDysonStage(index) {
        var stage = C.dysonStages[Number(index)];
        var previous;
        if (!state.flags.stargateActive) return { ok: false, message: '先激活皇家星门并稳定恒星工程航线。' };
        if (!state.researchedTechs.dysonSwarm) return { ok: false, message: '请先完成戴森建造群科技。' };
        if (!stage) return { ok: false, message: '未找到这个工程阶段。' };
        if (state.dysonStages[stage.id]) return { ok: false, message: '这个阶段已经完成。' };
        previous = Number(index) > 0 ? C.dysonStages[Number(index) - 1] : null;
        if (previous && !state.dysonStages[previous.id]) return { ok: false, message: '请先完成前一阶段。' };
        if (!payCost(stage.cost)) return { ok: false, message: '超级工程物资不足。' };
        state.dysonStages[stage.id] = true;
        if (stage.id === 'sphere') {
            state.dysonSpheres += 1;
            addResource('energy', 250000000);
            state.archive.unshift({ at: Date.now(), era: 'interstellar', text: '太阳戴森球闭合，整颗恒星成为帝国动力核心。' });
        }
        checkUniversalUnlock();
        checkAchievements();
        emit('engineering', { type: 'dyson', stage: stage.id });
        notify(stage.name + '建设完成。', 'success');
        return { ok: true, message: stage.name + '建设完成。' };
    }

    function coronationRequirements() {
        return [
            { id: 'stargate', label: '激活皇家星门', met: !!state.flags.stargateActive },
            { id: 'dyson', label: '太阳系至少一座戴森球', met: state.dysonSpheres >= 1 },
            { id: 'stars', label: '控制至少十二个恒星系统', met: controlledStarCount() >= 12 },
            { id: 'factions', label: '六个外星阵营各控制至少一系', met: representedFactionCount() >= 6 }
        ];
    }

    function checkUniversalUnlock() {
        if (coronationRequirements().every(function (item) { return item.met; })) {
            unlockEraInternal('universal');
        }
    }

    function darkMatterGain() {
        var palaceEarth = C.regionOrder.slice(0, 8).filter(regionComplete).length;
        var achievementCount = Object.keys(state.achievements).length;
        return Math.floor(palaceEarth * 3 + achievementCount * 2 + controlledStarCount() * 5 + state.dysonSpheres * 60 + (state.legacy.coronations + 1) * 100);
    }

    function completeThroneStage(index) {
        var stage = C.throneStages[Number(index)];
        var previous;
        var gain;
        if (!state.unlockedEras.universal) return { ok: false, message: '宇宙凤座尚未解锁。' };
        if (!stage) return { ok: false, message: '未找到这个工程阶段。' };
        if (state.throneStages[stage.id]) return { ok: false, message: '这个阶段已经完成。' };
        previous = Number(index) > 0 ? C.throneStages[Number(index) - 1] : null;
        if (previous && !state.throneStages[previous.id]) return { ok: false, message: '请先完成前一阶段。' };
        if (stage.id === 'coronation' && !coronationRequirements().every(function (item) { return item.met; })) return { ok: false, message: '加冕条件尚未全部满足。' };
        if (!payCost(stage.cost)) return { ok: false, message: '宇宙凤座所需物资不足。' };
        state.throneStages[stage.id] = true;
        if (stage.id === 'coronation') {
            state.coronated = true;
            gain = darkMatterGain();
            state.legacy.darkMatter += gain;
            state.legacy.coronations += 1;
            state.archive.unshift({ at: Date.now(), era: 'universal', text: '万星朝觐，甄嬛登上宇宙凤座，获授“宇宙皇帝甄嬛”。' });
            checkAchievements();
            emit('coronation', { darkMatter: gain });
            Game.save(true);
            return { ok: true, coronated: true, darkMatter: gain, message: '宇宙加冕完成。' };
        }
        emit('engineering', { type: 'throne', stage: stage.id });
        notify(stage.name + '建设完成。', 'success');
        return { ok: true, message: stage.name + '建设完成。' };
    }

    function achievementTest(achievement) {
        var counts;
        switch (achievement.test) {
        case 'projects': return state.stats.totalProjects >= achievement.value;
        case 'flag': return !!(state.flags[achievement.value] || state.storyItems[achievement.value]);
        case 'buildings': return state.stats.totalBuildings >= achievement.value;
        case 'project': return projectComplete(achievement.value);
        case 'region': return !!state.unlockedRegions[achievement.value];
        case 'stars': return controlledStarCount() >= achievement.value;
        case 'factions':
            counts = factionCounts();
            return Object.keys(counts).filter(function (id) { return counts[id] > 0; }).length >= achievement.value;
        case 'dyson': return state.dysonSpheres >= achievement.value;
        case 'coronations': return state.legacy.coronations >= achievement.value;
        case 'timeline': return state.legacy.timeline >= achievement.value;
        default: return false;
        }
    }

    function checkAchievements() {
        C.achievements.forEach(function (achievement) {
            if (!state.achievements[achievement.id] && achievementTest(achievement)) {
                state.achievements[achievement.id] = Date.now();
                notify('成就达成：' + achievement.name, 'achievement');
                emit('achievement', { id: achievement.id });
            }
        });
    }

    function currentRank() {
        var rank = C.ranks[0].name;
        C.ranks.forEach(function (entry) {
            if (entry.test === 'start') rank = entry.name;
            else if (entry.project && projectComplete(entry.project)) rank = entry.name;
            else if (entry.coronated && state.coronated) rank = entry.name;
        });
        return rank;
    }

    function currentPageTitle() {
        if (state.coronated) return '银河甄嬛皇朝';
        if (state.currentEra === 'palace' && regionComplete('suiyu')) return '皇家内务公司';
        return eraData(state.currentEra).title;
    }

    function manualGather(id) {
        var amount = manualGain();
        if (!state.unlockedResources[id]) return 0;
        addResource(id, amount);
        state.stats.manualActions += 1;
        emit('resource', { id: id });
        return amount;
    }

    function manualGain() {
        return Math.max(1, Math.ceil((1 + state.legacy.upgrades.manual * 0.5) * (1 + state.legacy.coronations * 0.5)));
    }

    function tradePalace(id) {
        var trades = {
            silverTael: { amount: 100, gold: 4, science: 12 },
            jewelry: { amount: 25, gold: 8, science: 8 },
            palaceWood: { amount: 120, gold: 2, science: 9 },
            silk: { amount: 80, gold: 3, science: 10 },
            spice: { amount: 50, gold: 3, science: 12 },
            herb: { amount: 50, gold: 2, science: 14 },
            classics: { amount: 40, gold: 1, science: 22 },
            token: { amount: 30, gold: 5, science: 15 }
        };
        var trade = trades[id];
        if (!state.unlockedEras.earth) return { ok: false, message: '皇家贸易署尚未设立。' };
        if (!trade || resourceAmount(id) < trade.amount) return { ok: false, message: '宫廷库存不足一批。' };
        addResource(id, -trade.amount);
        addResource('gold', trade.gold);
        addResource('science', trade.science);
        emit('resource', { id: id });
        return { ok: true, message: '一批' + resourceName(id) + '已兑换为金锭与科研档案。' };
    }

    function legacyUpgradeCost(id) {
        var level = Number(state.legacy.upgrades[id]) || 0;
        return Math.ceil(25 * Math.pow(2, level));
    }

    function buyLegacyUpgrade(id) {
        var limits = { production: 12, manual: 10, research: 6, fleet: 6, offline: 8 };
        var level = Number(state.legacy.upgrades[id]) || 0;
        var cost = legacyUpgradeCost(id);
        if (!own(limits, id)) return { ok: false, message: '未找到这项时间线遗产。' };
        if (level >= limits[id]) return { ok: false, message: '这项遗产已经达到上限。' };
        if (state.legacy.darkMatter < cost) return { ok: false, message: '暗物质结晶不足。' };
        state.legacy.darkMatter -= cost;
        state.legacy.upgrades[id] = level + 1;
        emit('legacy', { id: id });
        return { ok: true, message: '时间线遗产已经强化。' };
    }

    function restartTimeline() {
        var preserved;
        if (!state.coronated) return { ok: false, message: '只有完成宇宙加冕后才能重启时间线。' };
        state.legacy.timeline += 1;
        preserved = {
            achievements: state.achievements,
            archive: state.archive,
            settings: state.settings,
            legacy: state.legacy
        };
        state = initialState(preserved);
        lastTick = Date.now();
        checkAchievements();
        Game.save(true);
        emit('timelineRestart', { timeline: state.legacy.timeline });
        notify('新时间线已经从碎玉轩展开，永久遗产全部保留。', 'success');
        return { ok: true, message: '新时间线已经开始。' };
    }

    function validBooleanMap(source, allowed) {
        var result = map();
        if (!source || typeof source !== 'object') return result;
        Object.keys(source).forEach(function (id) {
            if (source[id] && (!allowed || allowed[id])) result[id] = true;
        });
        return result;
    }

    function restoreState(raw) {
        var fresh;
        var savedLegacy;
        var regionId;
        var region;
        var savedProjects;
        var i;
        var project;
        var allowedStoryDialogs = map();
        if (!raw || raw.identity !== C.product || Number(raw.version) !== C.saveVersion) return false;

        savedLegacy = raw.legacy || {};
        fresh = initialState({
            achievements: raw.achievements,
            archive: raw.archive,
            settings: raw.settings,
            legacy: {
                darkMatter: Math.max(0, Number(savedLegacy.darkMatter) || 0),
                coronations: Math.max(0, Math.floor(Number(savedLegacy.coronations) || 0)),
                timeline: Math.max(0, Math.floor(Number(savedLegacy.timeline) || 0)),
                upgrades: savedLegacy.upgrades || {}
            }
        });
        state = fresh;

        Object.keys(C.resources).forEach(function (id) {
            var savedLevel;
            if (C.resources[id].storageMode === 'unlimited') return;
            savedLevel = raw.storageLevels && Number(raw.storageLevels[id]);
            if (isFinite(savedLevel) && savedLevel > 0) {
                state.storageLevels[id] = Math.max(0, Math.min(47, Math.floor(savedLevel)));
            }
        });

        /* Project gates may depend on researched technology. Seed only known
         * technology IDs for progression replay, then validate them again once
         * all sequential project completions have been reconstructed. */
        Object.keys(C.techs).forEach(function (id) {
            if (raw.researchedTechs && raw.researchedTechs[id]) state.researchedTechs[id] = true;
        });
        Object.keys(state.researchedTechs).forEach(function (id) {
            (C.techs[id].unlockResources || []).forEach(unlockResource);
        });

        savedProjects = raw.completedProjects || {};
        for (i = 0; i < C.regionOrder.length; i++) {
            regionId = C.regionOrder[i];
            region = C.regions[regionId];
            if (!state.unlockedRegions[regionId]) break;
            for (var j = 0; j < region.projects.length; j++) {
                project = region.projects[j];
                if (!savedProjects[regionId] || !savedProjects[regionId][project.id]) break;
                completeProject(regionId, project.id, true);
            }
        }

        allowedStoryDialogs.opening = true;
        C.regionOrder.forEach(function (id) { allowedStoryDialogs[id] = true; });
        state.seenStoryDialogs = validBooleanMap(raw.seenStoryDialogs, allowedStoryDialogs);
        /* Saves created before story dialogs existed should continue from their
         * current position instead of replaying every historical modal. */
        if (!raw.seenStoryDialogs) {
            state.seenStoryDialogs.opening = true;
            C.regionOrder.forEach(function (id) {
                if (state.completedRegions[id]) state.seenStoryDialogs[id] = true;
            });
        }

        Object.keys(C.resources).forEach(function (id) {
            if (raw.resources && isFinite(raw.resources[id])) state.resources[id] = Math.max(0, Math.min(resourceCapacity(id), Number(raw.resources[id])));
        });

        Object.keys(buildingCatalog).forEach(function (id) {
            if (raw.buildingCounts && isFinite(raw.buildingCounts[id])) state.buildingCounts[id] = Math.max(0, Math.floor(Number(raw.buildingCounts[id])));
        });
        state.unlockedBuildings = validBooleanMap(raw.unlockedBuildings, buildingCatalog);

        state.researchedTechs = map();
        Object.keys(C.techs).forEach(function (id) {
            var tech = C.techs[id];
            if (raw.researchedTechs && raw.researchedTechs[id] &&
                    (tech.requires || []).every(function (required) { return !!state.researchedTechs[required]; }) &&
                    (!tech.requiresProject || projectComplete(tech.requiresProject))) {
                state.researchedTechs[id] = true;
            }
        });
        Object.keys(state.researchedTechs).forEach(function (id) {
            (C.techs[id].unlockResources || []).forEach(unlockResource);
        });

        state.controlledStars = map();
        Object.keys(raw.controlledStars || {}).forEach(function (id) {
            var index = Number(id);
            if (raw.controlledStars[id] && index >= 0 && index < C.starNames.length) state.controlledStars[index] = true;
        });

        state.dysonStages = map();
        C.dysonStages.forEach(function (stage, index) {
            if (raw.dysonStages && raw.dysonStages[stage.id] && (index === 0 || state.dysonStages[C.dysonStages[index - 1].id])) state.dysonStages[stage.id] = true;
        });
        state.dysonSpheres = state.dysonStages.sphere ? Math.max(1, Math.floor(Number(raw.dysonSpheres) || 1)) : 0;

        state.throneStages = map();
        C.throneStages.forEach(function (stage, index) {
            if (raw.throneStages && raw.throneStages[stage.id] && (index === 0 || state.throneStages[C.throneStages[index - 1].id])) state.throneStages[stage.id] = true;
        });
        state.coronated = !!(state.throneStages.coronation && raw.coronated);
        state.stats = Object.assign(state.stats, raw.stats || {});
        state.createdAt = Number(raw.createdAt) || Date.now();
        state.lastSavedAt = Number(raw.lastSavedAt) || Date.now();
        state.currentRegion = state.unlockedRegions[raw.currentRegion] ? raw.currentRegion : state.currentRegion;
        state.currentEra = state.unlockedEras[raw.currentEra] ? raw.currentEra : state.currentEra;
        checkUniversalUnlock();
        checkAchievements();
        return true;
    }

    function savePayload() {
        state.identity = C.product;
        state.version = C.saveVersion;
        return {
            product: C.product,
            version: C.saveVersion,
            savedAt: state.lastSavedAt,
            state: cloneForSave(state)
        };
    }

    function loadGame() {
        var raw = global.localStorage.getItem(SAVE_KEY);
        var parsed;
        var offline;
        if (!raw) return false;
        try {
            parsed = JSON.parse(raw);
        } catch (error) {
            notify('存档格式损坏，已从新的碎玉轩时间线开始。', 'warning');
            return false;
        }
        if (!parsed || parsed.product !== C.product || Number(parsed.version) !== C.saveVersion || !restoreState(parsed.state)) {
            notify('存档产品标识或版本不兼容，未读取该存档。', 'warning');
            return false;
        }
        offline = Math.min(86400, Math.max(0, (Date.now() - state.lastSavedAt) / 1000));
        if (offline > 2) {
            simulateOffline(offline);
            notify('已结算' + Game.formatDuration(offline) + '的离线生产（上限二十四小时）。', 'info');
        }
        state.lastSavedAt = Date.now();
        return true;
    }

    function simulateOffline(seconds) {
        var remaining = Math.min(86400, Math.max(0, seconds));
        var step;
        var multiplier = 1 + (Number(state.legacy.upgrades.offline) || 0) * 0.05;
        while (remaining > 0) {
            step = Math.min(360, remaining);
            simulateProduction(step * multiplier);
            remaining -= step;
        }
    }

    function tick() {
        var now = Date.now();
        var delta = Math.min(5, Math.max(0, (now - lastTick) / 1000));
        lastTick = now;
        if (!state) return;
        simulateProduction(delta);
        state.stats.playSeconds += delta;
        autoSaveElapsed += delta;
        if (state.settings.autosave && autoSaveElapsed >= 30) {
            autoSaveElapsed = 0;
            Game.save(true);
            emit('autosave');
        }
        emit('tick', { delta: delta });
    }

    Game.content = C;
    Game.getState = function () { return state; };
    Game.getBuildingCatalog = function () { return buildingCatalog; };
    Game.getStarCatalog = function () { return starCatalog; };
    Game.getBuildingCost = scaledBuildingCost;
    Game.isBuildingAvailable = buildingAvailable;
    Game.buyBuilding = buyBuilding;
    Game.maxAffordableBuildings = maxAffordableBuildings;
    Game.manualGather = manualGather;
    Game.tradePalace = tradePalace;
    Game.getProductionRates = aggregateRates;
    Game.getProductionMultiplier = productionMultiplier;
    Game.isTechAvailable = techAvailable;
    Game.researchTech = researchTech;
    Game.isTabUnlocked = tabUnlocked;
    Game.controlStar = controlStar;
    Game.getFleetCost = fleetCost;
    Game.getControlledStarCount = controlledStarCount;
    Game.getFactionCounts = factionCounts;
    Game.completeDysonStage = completeDysonStage;
    Game.completeThroneStage = completeThroneStage;
    Game.getCoronationRequirements = coronationRequirements;
    Game.getDarkMatterGain = darkMatterGain;
    Game.buyLegacyUpgrade = buyLegacyUpgrade;
    Game.getLegacyUpgradeCost = legacyUpgradeCost;
    Game.restartTimeline = restartTimeline;
    Game.getRank = currentRank;
    Game.getPageTitle = currentPageTitle;
    Game.getEra = function () { return eraData(state.currentEra); };
    Game.getResourceName = resourceName;
    Game.getResourceDescription = resourceDescription;
    Game.hasSeenStoryDialog = storyDialogSeen;
    Game.markStoryDialogSeen = markStoryDialogSeen;
    Game.getUnseenStoryDialogs = unseenStoryDialogIds;
    Game.getResourceCapacity = resourceCapacity;
    Game.isStorageUnlocked = storageUnlocked;
    Game.getStorageLevel = storageLevel;
    Game.getStorageUpgradeCost = storageUpgradeCost;
    Game.upgradeStorage = upgradeStorage;
    Game.getManualGain = manualGain;
    Game.canAfford = canAfford;
    Game.checkAchievements = checkAchievements;
    Game.notify = notify;
    Game.subscribe = function (listener) {
        if (typeof listener !== 'function') return function () {};
        listeners.push(listener);
        return function () {
            var index = listeners.indexOf(listener);
            if (index >= 0) listeners.splice(index, 1);
        };
    };

    Game.formatNumber = function (value) {
        var number = Number(value) || 0;
        if (!isFinite(number)) return '无限';
        var absolute = Math.abs(number);
        var integer = number < 0 ? Math.ceil(number) : Math.floor(number);
        if (state && state.settings.compactNumbers) {
            if (absolute >= 1e12) return (integer < 0 ? Math.ceil(integer / 1e12) : Math.floor(integer / 1e12)) + '万亿';
            if (absolute >= 1e8) return (integer < 0 ? Math.ceil(integer / 1e8) : Math.floor(integer / 1e8)) + '亿';
            if (absolute >= 1e4) return (integer < 0 ? Math.ceil(integer / 1e4) : Math.floor(integer / 1e4)) + '万';
        }
        return integer.toLocaleString('zh-CN');
    };

    Game.formatDuration = function (seconds) {
        var hours = Math.floor(seconds / 3600);
        var minutes = Math.floor((seconds % 3600) / 60);
        if (hours >= 24) return Math.floor(hours / 24) + '天' + (hours % 24) + '小时';
        if (hours > 0) return hours + '小时' + minutes + '分钟';
        return Math.max(1, minutes) + '分钟';
    };

    Game.save = function (silent) {
        if (!state) return null;
        state.lastSavedAt = Date.now();
        var payload = savePayload();
        global.localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
        if (!silent) notify('进度已保存到甄嬛公司专用存档。', 'success');
        return payload;
    };

    Game.load = loadGame;

    Game.export = function () {
        var payload = Game.save(true);
        var text = JSON.stringify(payload);
        var compressed = global.LZString ? global.LZString.compressToBase64(text) : text;
        var field = global.document.getElementById('impexpField');
        if (field) {
            field.value = compressed;
            field.select();
        }
        notify('存档文本已生成。', 'success');
        return compressed;
    };

    Game.import = function () {
        var field = global.document.getElementById('impexpField');
        var value = field ? field.value.trim() : '';
        var decoded = value;
        var payload;
        if (!value) {
            notify('请先粘贴要导入的存档文本。', 'warning');
            return false;
        }
        try {
            if (global.LZString) decoded = global.LZString.decompressFromBase64(value) || value;
            payload = JSON.parse(decoded);
        } catch (error) {
            notify('无法解析存档文本，现有进度未改变。', 'warning');
            return false;
        }
        if (!payload || payload.product !== C.product || Number(payload.version) !== C.saveVersion || !payload.state || payload.state.identity !== C.product) {
            notify('该文本不是兼容的甄嬛公司第一版存档，现有进度未改变。', 'warning');
            return false;
        }
        if (!restoreState(payload.state)) {
            notify('存档校验失败，现有进度未改变。', 'warning');
            return false;
        }
        Game.save(true);
        emit('import');
        notify('存档导入成功。', 'success');
        return true;
    };

    Game.deleteSave = function () {
        global.localStorage.removeItem(SAVE_KEY);
        state = initialState();
        emit('reset');
        notify('本产品存档已删除，新的碎玉轩时间线已经建立。', 'success');
        return true;
    };

    Game.resources = {
        get entries() {
            var entries = {};
            if (!state) return entries;
            Object.keys(C.resources).forEach(function (id) {
                entries[id] = {
                    id: id,
                    name: C.resources[id].name,
                    current: resourceAmount(id),
                    capacity: resourceCapacity(id),
                    unlocked: !!state.unlockedResources[id]
                };
            });
            return entries;
        },
        get: resourceAmount,
        add: addResource,
        take: function (id, amount) { return addResource(id, -Math.abs(amount)); },
        getResourceData: function (id) {
            if (!C.resources[id] || !state) return null;
            return {
                id: id,
                name: C.resources[id].name,
                current: resourceAmount(id),
                capacity: resourceCapacity(id),
                unlocked: !!state.unlockedResources[id]
            };
        }
    };

    Game.buildings = {
        get entries() { return buildingCatalog; },
        getBuildingData: function (id) { return buildingCatalog[id] || null; },
        buy: buyBuilding
    };

    Game.progressionData = {
        regionOrder: C.regionOrder.slice(0, 8),
        regions: C.regions,
        eras: C.eras
    };

    Game.progression = {
        regionOrder: C.regionOrder.slice(0, 8),
        regions: C.regions,
        data: { regions: C.regions, eras: C.eras },
        initialise: function () { if (!state) state = initialState(); return progressionSnapshot(); },
        canEnterRegion: function (id) { return !!(state && C.regions[id] && state.unlockedRegions[id] && state.unlockedEras[C.regions[id].era]); },
        completeProject: function (regionId, projectId) { return completeProject(regionId, projectId, false); },
        unlockEra: unlockEraInternal,
        setCurrentRegion: function (id) {
            if (!this.canEnterRegion(id)) return false;
            state.currentRegion = id;
            state.currentEra = C.regions[id].era;
            emit('regionSelected', { id: id });
            return true;
        },
        isProjectComplete: function (regionId, projectId) { return !!(state.completedProjects[regionId] && state.completedProjects[regionId][projectId]); },
        getRegionProgress: function (regionId) {
            var region = C.regions[regionId];
            var completed = region ? region.projects.filter(function (project) { return state.completedProjects[regionId] && state.completedProjects[regionId][project.id]; }).length : 0;
            return { completed: completed, total: region ? region.projects.length : 0, complete: !!(region && completed === region.projects.length) };
        },
        getCostStatus: function (regionId, projectId) {
            var region = C.regions[regionId];
            var project = region && region.projects.filter(function (item) { return item.id === projectId; })[0];
            var costs = [];
            if (!project) return { affordable: false, costs: [] };
            Object.keys(project.cost || {}).forEach(function (id) {
                var required = Number(project.cost[id]) || 0;
                costs.push({ id: id, name: resourceName(id), current: resourceAmount(id), required: required, sufficient: resourceAmount(id) >= required });
            });
            return { affordable: canAfford(project.cost || {}), costs: costs };
        },
        save: function (data) { data = data || {}; data.progression = progressionSnapshot(); return data; },
        load: function (data) { return !!(data && data.state && restoreState(data.state)); },
        getState: progressionSnapshot,
        subscribe: Game.subscribe
    };

    Game.start = function () {
        if (state) return;
        initialiseCatalog();
        state = initialState();
        loadGame();
        checkAchievements();
        lastTick = Date.now();
        tickHandle = global.setInterval(tick, 100);
        emit('ready');
    };

    Game.stop = function () {
        if (tickHandle) global.clearInterval(tickHandle);
        tickHandle = null;
    };
}(window));
