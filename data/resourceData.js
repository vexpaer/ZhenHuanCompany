Game.resourceCategoryData = (function () {

    var instance = {};

    instance.energy = {
        title: '能源物资',
        category: 'energy'
    };

    instance.earth = {
        class: 'collapseEarth',
        title: '地球工业物资',
        category: 'earth'
    };

    instance.innerSol = {
        class: 'collapseInnerPlanetary',
        title: '内太阳系物资',
        category: 'innerSol'
    };

    instance.outerSol = {
        class: 'collapseOuterPlanetary',
        title: '外太阳系物资',
        category: 'outerSol'
    };

    return instance;

}());

Game.resourceData = (function () {

    var instance = {};


    /*********************
     * Energy Resources  *
     *********************/

    instance.energy = {
        name: '蓄电池',
        desc: '由蒸汽机、太阳能阵列、核反应堆与聚变设施持续充能，是所有自动化设施运转的基础。扩建电池组可以提高储能上限。',
        icon: 'energyIcon',
        category: 'energy',
        baseCapacity: 50000,
        unlocked: false
    };

    instance.plasma = {
        name: '等离子核心',
        desc: '将高温等离子体封存在磁约束容器中的能源核心，用于量子设施与帝国超级工程。',
        icon: 'plasmaIcon',
        category: 'energy',
        baseCapacity: 50,
        unlocked: false
    };

    instance.uranium = {
        name: '铀燃料棒',
        desc: '经提炼与封装的裂变燃料，是核电站和深空动力系统的核心耗材。',
        icon: 'uraniumIcon',
        category: 'energy',
        baseCapacity: 50,
        unlocked: false
    };

    instance.lava = {
        name: '地热矿浆罐',
        desc: '从火山与地幔井抽取后密封的高温矿浆，可为大型发电设备提供稳定热源。',
        icon: 'lavaIcon',
        category: 'energy',
        baseCapacity: 50,
        unlocked: false
    };

    /********************
     * Earth Resources  *
     ********************/

    instance.oil = {
        name: '石油桶',
        desc: '从地下油田抽取并封装的工业原料，用于燃料、化工与第二代生产设施。',
        icon: 'oilIcon',
        category: 'earth',
        baseCapacity: 50,
        unlocked: false
    };

    instance.metal = {
        name: '钢材',
        desc: '地球工业最基础的结构材料，用于仓储扩建、机械制造、铁路与航天工程。',
        icon: 'metalIcon',
        category: 'earth',
        baseCapacity: 50,
        unlocked: true
    };

    instance.gem = {
        name: '工业晶体',
        desc: '经过筛选和加工的高纯晶体，用于精密刀具、光学设备与高级机械部件。',
        icon: 'gemIcon',
        category: 'earth',
        baseCapacity: 50,
        unlocked: true
    };

    instance.charcoal = {
        name: '煤炭',
        desc: '早期工业的主要燃料，可驱动蒸汽机并为冶炼设施供热。',
        icon: 'charcoalIcon',
        category: 'earth',
        baseCapacity: 50,
        unlocked: false
    };

    instance.wood = {
        name: '木材',
        desc: '由林场采伐并加工的基础建材，主要用于早期工具、建筑与燃料生产。',
        icon: 'woodIcon',
        category: 'earth',
        baseCapacity: 50,
        unlocked: true
    };

    instance.silicon = {
        name: '硅晶圆',
        desc: '从高纯硅加工而成的电子材料，用于自动化系统、计算设备与超级工程控制核心。',
        icon: 'siliconIcon',
        category: 'earth',
        baseCapacity: 50,
        unlocked: false
    };


    /******************************
     * Inner Planetary Resources  *
     ******************************/

    instance.lunarite = {
        name: '月岩',
        desc: '在月球表面开采的致密矿石，是扩建轨道设施与深空机械的重要材料。',
        icon: 'lunariteIcon',
        category: 'innerSol',
        baseCapacity: 50,
        unlocked: false
    };

    instance.methane = {
        name: '甲烷罐',
        desc: '从金星等天体采集并压缩储存的甲烷，可用于高效发电和航天化工。',
        icon: 'methaneIcon',
        category: 'innerSol',
        baseCapacity: 50,
        unlocked: false
    };

    instance.titanium = {
        name: '钛合金',
        desc: '以火星钛矿冶炼的轻质高强合金，用于深空机械、舰体与甲烷电站。',
        icon: 'titaniumIcon',
        category: 'innerSol',
        baseCapacity: 50,
        unlocked: false
    };

    instance.gold = {
        name: '金锭',
        desc: '从小行星矿脉提炼的高纯金锭，用于精密电路、帝国贸易与超级工程。',
        icon: 'goldIcon',
        category: 'innerSol',
        baseCapacity: 50,
        unlocked: false
    };

    instance.silver = {
        name: '白银',
        desc: '主要采自小行星带的高导电金属，用于能源设备与精密制造。',
        icon: 'silverIcon',
        category: 'innerSol',
        baseCapacity: 50,
        unlocked: false
    };

    /******************************
     * Outer Planetary Resources  *
     ******************************/

    instance.hydrogen = {
        name: '氢燃料罐',
        desc: '从木星等气态巨行星采集并压缩的氢，是聚变反应和深空工业的燃料。',
        icon: 'hydrogenIcon',
        category: 'outerSol',
        baseCapacity: 50,
        unlocked: false
    };

    instance.helium = {
        name: '氦-3燃料罐',
        desc: '从土星等气态巨行星采集的氦-3，是高效聚变与等离子生产的关键燃料。',
        icon: 'heliumIcon',
        category: 'outerSol',
        baseCapacity: 50,
        unlocked: false
    };

    instance.ice = {
        name: '深空冰',
        desc: '从冥王星等寒冷天体运回的高纯水冰，用于生命保障、推进剂与量子设施冷却。',
        icon: 'iceIcon',
        category: 'outerSol',
        baseCapacity: 50,
        unlocked: false
    };

    instance.meteorite = {
        name: '陨星合金',
        desc: '以陨星矿物和等离子核心精炼的超强合金，用于舰队与星际级建筑。',
        icon: 'meteoriteIcon',
        category: 'outerSol',
        baseCapacity: 50,
        unlocked: false
    };

    instance.science = {
        name: '科研档案',
        desc: '皇家科学院积累的实验记录与工程图纸，用于解锁新的工业和宇宙技术。',
        icon: 'scienceIcon',
        baseCapacity: 1000000,
        unlocked: false
    };

    return instance;
}());

Game.storageData = (function(){

    var instance = {};

    // Storage Upgrades
    var baseUpgradeData = {
        name: '扩建仓储：',
        unlocked: true,
        costType: COST_TYPE.FIXED,
        current: 0,
        maxLevel: -1,
        resource: undefined,
        displayNeedsUpdate: true,

        buttonText: '扩建仓储',


        apply: function (self) {
            if (typeof self.resource === 'undefined') {
                return;
            }
            var res = Game.resources.getResourceData(self.resource);
            res.capacity *= 2;
            res.displayNeedsUpdate = true;
            self.displayNeedsUpdate = true;
        },
    };

    /*********************
     * Energy Resources  *
     *********************/

    instance.storageUpgradePlasma = $.extend({}, baseUpgradeData, {
        desc: '将等离子核心储量上限扩建至 ',
        resource: 'plasma',
        cost: {
            'plasma': 50
        }
    });

    instance.storageUpgradeUranium = $.extend({}, baseUpgradeData, {
        desc: '将铀燃料棒储量上限扩建至 ',
        resource: 'uranium',
        cost: {
            'uranium': 50,
            'lunarite': 20
        }
    });

    instance.storageUpgradeLava = $.extend({}, baseUpgradeData, {
        desc: '将地热矿浆罐储量上限扩建至 ',
        resource: 'lava',
        cost: {
            'lava': 50,
            'lunarite': 20
        }
    });

    /********************
     * Earth Resources  *
     ********************/

    instance.storageUpgradeOil = $.extend({}, baseUpgradeData, {
        desc: '将石油桶储量上限扩建至 ',
        resource: 'oil',
        cost: {
            'oil': 50,
            'metal': 20
        }
    });

    instance.storageUpgradeMetal = $.extend({}, baseUpgradeData, {
        desc: '将钢材储量上限扩建至 ',
        resource: 'metal',
        cost: {
            'metal': 50
        }
    });

    instance.storageUpgradeGem = $.extend({}, baseUpgradeData, {
        desc: '将工业晶体储量上限扩建至 ',
        resource: 'gem',
        cost: {
            'gem': 50,
            'metal': 20
        }
    });

    instance.storageUpgradeCharcoal = $.extend({}, baseUpgradeData, {
        desc: '将煤炭储量上限扩建至 ',
        resource: 'charcoal',
        cost: {
            'charcoal': 50,
            'metal': 20
        }
    });

    instance.storageUpgradeWood = $.extend({}, baseUpgradeData, {
        desc: '将木材储量上限扩建至 ',
        resource: 'wood',
        cost: {
            'wood': 50,
            'metal': 20
        }
    });

    instance.storageUpgradeSilicon = $.extend({}, baseUpgradeData, {
        desc: '将硅晶圆储量上限扩建至 ',
        resource: 'silicon',
        cost: {
            'silicon': 50,
            'lunarite': 20
        }
    });

    /******************************
     * Inner Planetary Resources  *
     ******************************/

    instance.storageUpgradeLunarite = $.extend({}, baseUpgradeData, {
        desc: '将月岩储量上限扩建至 ',
        resource: 'lunarite',
        cost: {
            'lunarite': 50,
            'metal': 400
        }
    });

    instance.storageUpgradeMethane = $.extend({}, baseUpgradeData, {
        desc: '将甲烷罐储量上限扩建至 ',
        resource: 'methane',
        cost: {
            'methane': 50,
            'lunarite': 20
        }
    });

    instance.storageUpgradeTitanium = $.extend({}, baseUpgradeData, {
        desc: '将钛合金储量上限扩建至 ',
        resource: 'titanium',
        cost: {
            'titanium': 50,
            'lunarite': 20
        }
    });

    instance.storageUpgradeGold = $.extend({}, baseUpgradeData, {
        desc: '将金锭储量上限扩建至 ',
        resource: 'gold',
        cost: {
            'gold': 50,
            'lunarite': 20
        }
    });

    instance.storageUpgradeSilver = $.extend({}, baseUpgradeData, {
        desc: '将白银储量上限扩建至 ',
        resource: 'silver',
        cost: {
            'silver': 50,
            'lunarite': 20
        }
    });

    /******************************
     * Outer Planetary Resources  *
     ******************************/

    instance.storageUpgradeHydrogen = $.extend({}, baseUpgradeData, {
        desc: '将氢燃料罐储量上限扩建至 ',
        resource: 'hydrogen',
        cost: {
            'hydrogen': 50,
            'lunarite': 20
        }
    });

    instance.storageUpgradeHelium = $.extend({}, baseUpgradeData, {
        desc: '将氦-3燃料罐储量上限扩建至 ',
        resource: 'helium',
        cost: {
            'helium': 50,
            'lunarite': 20
        }
    });

    instance.storageUpgradeIce = $.extend({}, baseUpgradeData, {
        desc: '将深空冰储量上限扩建至 ',
        resource: 'ice',
        cost: {
            'ice': 50,
            'lunarite': 20
        }
    });

    instance.storageUpgradeMeteorite = $.extend({}, baseUpgradeData, {
        desc: '将陨星合金储量上限扩建至 ',
        resource: 'meteorite',
        cost: {
            'meteorite': 50,
            'lunarite': 4
        }
    });

    return instance;
}());
