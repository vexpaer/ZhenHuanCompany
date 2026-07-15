Game.buildingData = (function () {

    var instance = {};

    var baseProducerBuilding = {
        type: BUILDING_TYPE.PRODUCER,
        unlocked: false,
        maxCount: Number.MAX_VALUE,
        costType: COST_TYPE.FIXED
    };

    // Energy
    instance.energyT1 = $.extend({}, baseProducerBuilding, {
        name: '手工业蒸汽机',
        desc: '燃烧煤炭驱动蒸汽机，为皇家工坊的蓄电池组持续充能。',
        resource: 'energy',
        resourcePerSecond: {
            'energy': 2,
            'charcoal': -1
        },
        cost: {
            'metal': 50,
            'gem': 25
        }
    });

    instance.energyT2 = $.extend({}, baseProducerBuilding, {
        name: '工业太阳能板',
        desc: '利用日照缓慢充能，不消耗任何燃料。',
        resource: 'energy',
        resourcePerSecond: {
            'energy': 2
        },
        cost: {
            'metal': 30,
            'gem': 35
        }
    });

    instance.energyT3 = $.extend({}, baseProducerBuilding, {
        name: '行星甲烷电站',
        desc: '燃烧从金星运回的甲烷，为行星工业提供高额电力。',
        resource: 'energy',
        resourcePerSecond: {
            'energy': 23,
            'methane': -6
        },
        cost: {
            'lunarite': 110,
            'titanium': 90
        }
    });

    instance.energyT4 = $.extend({}, baseProducerBuilding, {
        name: '量子核裂变站',
        desc: '利用受控核裂变为大规模量子设施供电。',
        resource: 'energy',
        resourcePerSecond: {
            'energy': 153,
            'uranium': -7
        },
        cost: {
            'lunarite': 20000,
            'titanium': 10000
        }
    });

    instance.energyT5 = $.extend({}, baseProducerBuilding, {
        name: '星际地热磁流机',
        desc: '抽取地热矿浆的极端热能，通过磁流发电为星际工程快速充能。',
        resource: 'energy',
        resourcePerSecond: {
            'energy': 191,
            'lava': -11
        },
        cost: {
            'lunarite': 25000,
            'gem': 30000,
            'silver': 20000
        }
    });

    instance.energyT6 = $.extend({}, baseProducerBuilding, {
        name: '恒星聚变反应堆',
        desc: '让氢与氦-3发生受控聚变，复制恒星内部反应并释放巨量能源。',
        resource: 'energy',
        resourcePerSecond: {
            'energy': 273,
            'hydrogen': -10,
            'helium': -10
        },
        cost: {
            'lunarite': 30000,
            'titanium': 20000,
            'silicon': 15000
        }
    });

    // Plasma
    instance.plasmaT1 = $.extend({}, baseProducerBuilding, {
        name: '手工业等离子实验炉',
        desc: '用最初的磁约束设备向氢燃料注入巨量电能，将其封装成等离子核心。',
        resource: 'plasma',
        resourcePerSecond: {
            'energy': -1000,
            'hydrogen': -10,
            'plasma': 1
        },
        cost: {
            'lunarite': 75000,
            'gem': 68000,
            'silicon': 59000
        }
    });

    instance.plasmaT2 = $.extend({}, baseProducerBuilding, {
        name: '工业等离子约束井',
        desc: '以密集能束轰击氦-3气团，并用工业磁场约束生成的等离子体。',
        resource: 'plasma',
        resourcePerSecond: {
            'energy': -8500,
            'helium': -80,
            'plasma': 10
        },
        cost: {
            'lunarite': 810000,
            'silicon': 720000,
            'meteorite': 970
        }
    });

    instance.plasmaT3 = $.extend({}, baseProducerBuilding, {
        name: '行星电子洪流炉',
        desc: '让氢与氦-3穿过电子洪流，高效批量制造等离子核心。',
        resource: 'plasma',
        resourcePerSecond: {
            'energy': -15000,
            'helium': -100,
            'hydrogen': -100,
            'plasma': 140
        },
        cost: {
            'lunarite': 6200000,
            'silicon': 5900000,
            'meteorite': 12100
        }
    });

    // Uranium
    instance.uraniumT1 = $.extend({}, baseProducerBuilding, {
        name: '手工业铀矿筛',
        desc: '粉碎并筛选铀矿石，制成便于运输的初级铀燃料棒。',
        resource: 'uranium',
        resourcePerSecond: {
            'uranium': 1
        },
        cost: {
            'lunarite': 4000,
            'titanium': 2000,
            'gold': 2000
        }
    });

    instance.uraniumT2 = $.extend({}, baseProducerBuilding, {
        name: '工业矿体传送机',
        desc: '把深层含铀矿体直接传送至地表，提高铀燃料棒产量。',
        resource: 'uranium',
        resourcePerSecond: {
            'energy': -40,
            'uranium': 9
        },
        cost: {
            'lunarite': 10000,
            'uranium': 80,
            'oil': 10000
        }
    });

    instance.uraniumT3 = $.extend({}, baseProducerBuilding, {
        name: '行星铀浓缩厂',
        desc: '集中处理各地铀矿，提高可用于帝国核工业的燃料纯度。',
        resource: 'uranium',
        resourcePerSecond: {
            'energy': -180,
            'uranium': 61
        },
        cost: {
            'lunarite': 21700,
            'titanium': 23000,
            'silicon': 13500
        }
    });

    instance.uraniumT4 = $.extend({}, baseProducerBuilding, {
        name: '量子核料循环器',
        desc: '回收乏燃料中的可裂变物质，让铀燃料棒获得第二次服役机会。',
        resource: 'uranium',
        resourcePerSecond: {
            'energy': -436,
            'uranium': 235
        },
        cost: {
            'lunarite': 93100,
            'methane': 47000,
            'meteorite': 830
        }
    });

    // Lava
    instance.lavaT1 = $.extend({}, baseProducerBuilding, {
        name: '手工业耐热坩埚',
        desc: '用改良坩埚收集少量高温矿浆并密封入罐。',
        resource: 'lava',
        resourcePerSecond: {
            'lava': 1
        },
        cost: {
            'lunarite': 4000,
            'gem': 7000
        }
    });

    instance.lavaT2 = $.extend({}, baseProducerBuilding, {
        name: '工业地热抽取泵',
        desc: '从火山通道自动抽取矿浆，稳定灌装地热矿浆罐。',
        resource: 'lava',
        resourcePerSecond: {
            'energy': -58,
            'lava': 7
        },
        cost: {
            'lunarite': 16000,
            'titanium': 14000,
            'silicon': 6000
        }
    });

    instance.lavaT3 = $.extend({}, baseProducerBuilding, {
        name: '行星岩浆挤压机',
        desc: '以高温高压熔融岩石，在行星基地直接制造地热矿浆。',
        resource: 'lava',
        resourcePerSecond: {
            'energy': -237,
            'lava': 43
        },
        cost: {
            'lunarite': 69000,
            'titanium': 57000,
            'silicon': 39000
        }
    });

    instance.lavaT4 = $.extend({}, baseProducerBuilding, {
        name: '量子地幔精炼炉',
        desc: '深入地幔分解矿岩，以量子热场连续产出高纯地热矿浆。',
        resource: 'lava',
        resourcePerSecond: {
            'energy': -689,
            'lava': 187
        },
        cost: {
            'lunarite': 298000,
            'gold': 121000,
            'meteorite': 750
        }
    });

    /********************
     * Earth Resources  *
     ********************/

    // Oil
    instance.oilT1 = $.extend({}, baseProducerBuilding, {
        name: '手工业采油泵',
        desc: '用简易泵机从浅层油井抽取石油并装桶。',
        resource: 'oil',
        resourcePerSecond: {
            'oil': 1
        },
        cost: {
            'metal': 60,
            'gem': 20
        }
    });

    instance.oilT2 = $.extend({}, baseProducerBuilding, {
        name: '工业抽油机',
        desc: '以电力驱动大型抽油机，在工业规模上持续生产石油桶。',
        resource: 'oil',
        resourcePerSecond: {
            'energy': -4,
            'oil': 10
        },
        cost: {
            'metal': 250,
            'gem': 80,
            'oil': 50
        }
    });

    instance.oilT3 = $.extend({}, baseProducerBuilding, {
        name: '行星油田群',
        desc: '整合荒漠中的大型地下油藏，形成覆盖行星的石油供应网络。',
        resource: 'oil',
        resourcePerSecond: {
            'energy': -12,
            'oil': 63
        },
        cost: {
            'lunarite': 2400,
            'titanium': 2700,
            'silicon': 3900
        }
    });

    instance.oilT4 = $.extend({}, baseProducerBuilding, {
        name: '量子深海钻井台',
        desc: '漂浮于海洋的巨型平台，以量子勘探技术开采海床油藏。',
        resource: 'oil',
        resourcePerSecond: {
            'energy': -44,
            'oil': 246
        },
        cost: {
            'lunarite': 19400,
            'titanium': 16800,
            'meteorite': 760
        }
    });

    // Metal
    instance.metalT1 = $.extend({}, baseProducerBuilding, {
        name: '手工业采矿队',
        desc: '为皇家矿工配发镐具，开采并锻打最初的钢材。',
        resource: 'metal',
        unlocked: true,
        resourcePerSecond: {
            'metal': 1
        },
        cost: {
            'metal': 10,
            'wood': 5
        }
    });

    instance.metalT2 = $.extend({}, baseProducerBuilding, {
        name: '工业重型钻机',
        desc: '批量开采铁矿并送入炼钢厂，形成稳定钢材产能。',
        resource: 'metal',
        resourcePerSecond: {
            'energy': -2,
            'metal': 8
        },
        cost: {
            'metal': 160,
            'gem': 60,
            'oil': 50
        }
    });

    instance.metalT3 = $.extend({}, baseProducerBuilding, {
        name: '行星巨构钻机',
        desc: '在大陆矿带高速作业，为行星工业提供海量钢材。',
        resource: 'metal',
        resourcePerSecond: {
            'energy': -9,
            'metal': 108
        },
        cost: {
            'lunarite': 2800,
            'gem': 3400,
            'silicon': 4100
        }
    });

    instance.metalT4 = $.extend({}, baseProducerBuilding, {
        name: '量子相位钻机',
        desc: '弯曲局部时空，从矿层中以超越常规效率的速度提取钢材。',
        resource: 'metal',
        resourcePerSecond: {
            'energy': -24,
            'metal': 427
        },
        cost: {
            'lunarite': 29000,
            'gold': 18700,
            'meteorite': 900
        }
    });

    // Gem
    instance.gemT1 = $.extend({}, baseProducerBuilding, {
        name: '手工业晶体矿工',
        desc: '使用精细矿镐筛选可加工为工业晶体的原矿。',
        resource: 'gem',
        unlocked: true,
        resourcePerSecond: {
            'gem': 1
        },
        cost: {
            'metal': 15,
            'gem': 10
        }
    });

    instance.gemT2 = $.extend({}, baseProducerBuilding, {
        name: '工业精密钻机',
        desc: '以高强钻头批量开采晶体矿，速度稍慢但纯度更高。',
        resource: 'gem',
        resourcePerSecond: {
            'energy': -2,
            'gem': 4
        },
        cost: {
            'metal': 120,
            'gem': 200,
            'oil': 60
        }
    });

    instance.gemT3 = $.extend({}, baseProducerBuilding, {
        name: '行星金刚石钻机',
        desc: '使用金刚石钻头贯穿行星矿层，大幅提高工业晶体产量。',
        resource: 'gem',
        resourcePerSecond: {
            'energy': -15,
            'gem': 89
        },
        cost: {
            'lunarite': 3400,
            'gem': 8000,
            'silicon': 4500
        }
    });

    instance.gemT4 = $.extend({}, baseProducerBuilding, {
        name: '量子卡宾钻机',
        desc: '以超强卡宾材料和量子定位系统精确切取高纯工业晶体。',
        resource: 'gem',
        resourcePerSecond: {
            'energy': -40,
            'gem': 358
        },
        cost: {
            'lunarite': 21000,
            'gem': 27000,
            'meteorite': 800
        }
    });

    // Charcoal
    instance.charcoalT1 = $.extend({}, baseProducerBuilding, {
        name: '手工业炭窑',
        desc: '将木材送入传统炭窑，烧制早期工业所需的煤炭。',
        resource: 'charcoal',
        resourcePerSecond: {
            'wood': -2,
            'charcoal': 1
        },
        cost: {
            'metal': 10,
            'wood': 5
        }
    });

    instance.charcoalT2 = $.extend({}, baseProducerBuilding, {
        name: '工业电热炉',
        desc: '用电热炉稳定热解木材，比传统炭窑更高效。',
        resource: 'charcoal',
        resourcePerSecond: {
            'energy': -3,
            'wood': -6,
            'charcoal': 4
        },
        cost: {
            'metal': 80,
            'wood': 40,
            'oil': 100
        }
    });

    instance.charcoalT3 = $.extend({}, baseProducerBuilding, {
        name: '行星热解窑群',
        desc: '覆盖行星林区的大型窑群，以更少木材批量生产煤炭。',
        resource: 'charcoal',
        resourcePerSecond: {
            'energy': -13,
            'wood': -56,
            'charcoal': 53
        },
        cost: {
            'lunarite': 3500,
            'gem': 6200,
            'silicon': 3800
        }
    });

    instance.charcoalT4 = $.extend({}, baseProducerBuilding, {
        name: '量子生物质裂解器',
        desc: '在封闭量子热场中裂解生物质，不必再让整片森林化为灰烬。',
        resource: 'charcoal',
        resourcePerSecond: {
            'energy': -34,
            'wood': -148,
            'charcoal': 210
        },
        cost: {
            'lunarite': 15800,
            'lava': 12500,
            'meteorite': 560
        }
    });

    // Wood
    instance.woodT1 = $.extend({}, baseProducerBuilding, {
        name: '手工业伐木队',
        desc: '为伐木工配发斧具，向皇家工坊供应基础木材。',
        resource: 'wood',
        unlocked: true,
        resourcePerSecond: {
            'wood': 1
        },
        cost: {
            'metal': 10,
            'wood': 5
        }
    });

    instance.woodT2 = $.extend({}, baseProducerBuilding, {
        name: '工业激光锯',
        desc: '用工业激光高速切割林木，显著提高木材产量。',
        resource: 'wood',
        resourcePerSecond: {
            'energy': -4,
            'wood': 6
        },
        cost: {
            'metal': 50,
            'gem': 90,
            'oil': 40
        }
    });

    instance.woodT3 = $.extend({}, baseProducerBuilding, {
        name: '行星林业机群',
        desc: '自动规划采伐与补种，在行星尺度持续供应木材。',
        resource: 'wood',
        resourcePerSecond: {
            'energy': -16,
            'wood': 74
        },
        cost: {
            'lunarite': 3000,
            'titanium': 2700,
            'silicon': 2500
        }
    });

    instance.woodT4 = $.extend({}, baseProducerBuilding, {
        name: '量子木质重构器',
        desc: '把废弃生物质分解后重新排列纤维，制造可重复使用的标准木材。',
        resource: 'wood',
        resourcePerSecond: {
            'energy': -43,
            'wood': 297
        },
        cost: {
            'lunarite': 16000,
            'oil': 31200,
            'meteorite': 490
        }
    });

    // Silicon
    instance.siliconT1 = $.extend({}, baseProducerBuilding, {
        name: '手工业晶圆喷灯',
        desc: '用强化喷灯熔炼少量石英砂，制成最初的硅晶圆。',
        resource: 'silicon',
        resourcePerSecond: {
            'silicon': 1
        },
        cost: {
            'lunarite': 150,
            'titanium': 30
        }
    });

    instance.siliconT2 = $.extend({}, baseProducerBuilding, {
        name: '工业硅料熔炉',
        desc: '在工业炉中大规模熔炼砂料，提取电子级硅。',
        resource: 'silicon',
        resourcePerSecond: {
            'energy': -18,
            'silicon': 9
        },
        cost: {
            'lunarite': 500,
            'gem': 1200,
            'oil': 1600
        }
    });

    instance.siliconT3 = $.extend({}, baseProducerBuilding, {
        name: '行星晶圆工厂',
        desc: '从提纯硅锭到切片封装全线自动化，批量生产硅晶圆。',
        resource: 'silicon',
        resourcePerSecond: {
            'energy': -53,
            'silicon': 40
        },
        cost: {
            'lunarite': 3000,
            'gem': 8300,
            'silver': 2400
        }
    });

    instance.siliconT4 = $.extend({}, baseProducerBuilding, {
        name: '量子轨道炼硅舰',
        desc: '在轨道上采集并精炼荒漠砂料，以量子热场制造高纯硅晶圆。',
        resource: 'silicon',
        resourcePerSecond: {
            'energy': -138,
            'silicon': 157
        },
        cost: {
            'lunarite': 20000,
            'silicon': 17700,
            'meteorite': 400
        }
    });

    /******************************
     * Inner Planetary Resources  *
     ******************************/

    // Lunarite
    instance.lunariteT1 = $.extend({}, baseProducerBuilding, {
        name: '手工业月面矿工',
        desc: '派出首批月面矿工，以简易工具采集月岩。',
        resource: 'lunarite',
        resourcePerSecond: {
            'lunarite': 1
        },
        cost: {
            'gem': 500
        }
    });

    instance.lunariteT2 = $.extend({}, baseProducerBuilding, {
        name: '工业低重力钻机',
        desc: '针对月球低重力改造的钻机，轻巧得几乎会飘起来。',
        resource: 'lunarite',
        resourcePerSecond: {
            'energy': -20,
            'lunarite': 10
        },
        cost: {
            'metal': 1000,
            'gem': 600,
            'oil': 400
        }
    });

    instance.lunariteT3 = $.extend({}, baseProducerBuilding, {
        name: '行星月岩采石场',
        desc: '在月面建立大型采石场，其作业区从地球都清晰可见。',
        resource: 'lunarite',
        resourcePerSecond: {
            'energy': -70,
            'lunarite': 53
        },
        cost: {
            'lunarite': 8000,
            'gem': 5000,
            'silicon': 3500
        }
    });

    instance.lunariteT4 = $.extend({}, baseProducerBuilding, {
        name: '量子地核挖掘机',
        desc: '深入行星内部寻找与月岩同源的矿层，并以量子传送技术运出。',
        resource: 'lunarite',
        resourcePerSecond: {
            'energy': -182,
            'lunarite': 207
        },
        cost: {
            'titanium': 45000,
            'ice': 37000,
            'meteorite': 500
        }
    });

    // Methane
    instance.methaneT1 = $.extend({}, baseProducerBuilding, {
        name: '手工业甲烷收集器',
        desc: '吸入大气中的甲烷并压缩装罐，顺便让空气干净一点。',
        resource: 'methane',
        resourcePerSecond: {
            'methane': 1
        },
        cost: {
            'lunarite': 50
        }
    });

    instance.methaneT2 = $.extend({}, baseProducerBuilding, {
        name: '工业气体抽取机',
        desc: '以强力泵组从金星大气持续抽取甲烷。',
        resource: 'methane',
        resourcePerSecond: {
            'energy': -16,
            'methane': 8
        },
        cost: {
            'lunarite': 10000,
            'gem': 800,
            'oil': 600
        }
    });

    instance.methaneT3 = $.extend({}, baseProducerBuilding, {
        name: '行星生物甲烷场',
        desc: '以工程生物持续制造并回收甲烷，帝国拒绝解释其中细节。',
        resource: 'methane',
        resourcePerSecond: {
            'energy': -49,
            'methane': 37
        },
        cost: {
            'lunarite': 10000,
            'titanium': 9000,
            'silicon': 4100
        }
    });

    instance.methaneT4 = $.extend({}, baseProducerBuilding, {
        name: '量子深海气井',
        desc: '从土卫六海底热液喷口分离甲烷，并通过量子管线输送。',
        resource: 'methane',
        resourcePerSecond: {
            'energy': -132,
            'methane': 149
        },
        cost: {
            'lunarite': 52000,
            'helium': 47000,
            'meteorite': 390
        }
    });

    // Titanium
    instance.titaniumT1 = $.extend({}, baseProducerBuilding, {
        name: '手工业火星勘探队',
        desc: '派遣勘探队搜寻被火星风暴暴露的钛矿，并就地冶成合金。',
        resource: 'titanium',
        resourcePerSecond: {
            'titanium': 1
        },
        cost: {
            'gem': 1000
        }
    });

    instance.titaniumT2 = $.extend({}, baseProducerBuilding, {
        name: '工业月岩钻机',
        desc: '以月岩强化钻头深入火星地壳，开采钛矿。',
        resource: 'titanium',
        resourcePerSecond: {
            'energy': -13,
            'titanium': 9
        },
        cost: {
            'lunarite': 200,
            'gem': 800,
            'oil': 1000
        }
    });

    instance.titaniumT3 = $.extend({}, baseProducerBuilding, {
        name: '行星五联钻机',
        desc: '五组钻头同时掘进，大幅提高行星钛合金产能。',
        resource: 'titanium',
        resourcePerSecond: {
            'energy': -46,
            'titanium': 49
        },
        cost: {
            'lunarite': 14000,
            'gem': 11000,
            'silicon': 5600
        }
    });

    instance.titaniumT4 = $.extend({}, baseProducerBuilding, {
        name: '量子泰坦钻机',
        desc: '传说只有泰坦才能挥动的巨钻，如今由量子控制系统负责。',
        resource: 'titanium',
        resourcePerSecond: {
            'energy': -123,
            'titanium': 197
        },
        cost: {
            'lunarite': 63000,
            'gold': 27000,
            'meteorite': 600
        }
    });

    // Gold
    instance.goldT1 = $.extend({}, baseProducerBuilding, {
        name: '手工业探金机器人',
        desc: '由甲烷驱动的小型机器人，在小行星表面寻找金矿。',
        resource: 'gold',
        resourcePerSecond: {
            'gold': 1
        },
        cost: {
            'gem': 200,
            'methane': 50
        }
    });

    instance.goldT2 = $.extend({}, baseProducerBuilding, {
        name: '工业小行星破碎机',
        desc: '粉碎小行星并筛选金矿，比单台勘探机器人高效得多。',
        resource: 'gold',
        resourcePerSecond: {
            'energy': -19,
            'gold': 8
        },
        cost: {
            'lunarite': 500,
            'gem': 1500,
            'oil': 1000
        }
    });

    instance.goldT3 = $.extend({}, baseProducerBuilding, {
        name: '行星轨道采金站',
        desc: '这不是月亮，而是一座切开小行星核心、提炼金锭的轨道空间站。',
        resource: 'gold',
        resourcePerSecond: {
            'energy': -81,
            'gold': 51
        },
        cost: {
            'lunarite': 17000,
            'silver': 11500,
            'silicon': 8200
        }
    });

    instance.goldT4 = $.extend({}, baseProducerBuilding, {
        name: '量子时序炼金炉',
        desc: '加速精炼区的局部时间，让更多金锭在同一秒内出炉。',
        resource: 'gold',
        resourcePerSecond: {
            'energy': -223,
            'gold': 211
        },
        cost: {
            'lunarite': 61000,
            'helium': 15700,
            'meteorite': 600
        }
    });

    // Silver
    instance.silverT1 = $.extend({}, baseProducerBuilding, {
        name: '手工业探银艇',
        desc: '小型探银艇穿梭于小行星群，收集裸露的白银矿块。',
        resource: 'silver',
        resourcePerSecond: {
            'silver': 1
        },
        cost: {
            'lunarite': 100,
            'titanium': 20
        }
    });

    instance.silverT2 = $.extend({}, baseProducerBuilding, {
        name: '工业行星际激光器',
        desc: '以激光切开小行星，寻找其核心的白银矿脉。',
        resource: 'silver',
        resourcePerSecond: {
            'energy': -24,
            'silver': 13
        },
        cost: {
            'lunarite': 350,
            'gem': 900,
            'oil': 1200
        }
    });

    instance.silverT3 = $.extend({}, baseProducerBuilding, {
        name: '行星重型探银钻机',
        desc: '专为小行星采矿设计的重型空间钻机，持续追踪并开采白银。',
        resource: 'silver',
        resourcePerSecond: {
            'energy': -65,
            'silver': 53
        },
        cost: {
            'lunarite': 19500,
            'silver': 18200,
            'silicon': 11000
        }
    });

    instance.silverT4 = $.extend({}, baseProducerBuilding, {
        name: '量子原子剥离炮',
        desc: '从海王星轨道剥离小行星表层原子，显露其中的白银矿体。',
        resource: 'silver',
        resourcePerSecond: {
            'energy': -170,
            'silver': 208
        },
        cost: {
            'lunarite': 85100,
            'oil': 93800,
            'meteorite': 520
        }
    });

    /******************************
     * Outer Planetary Resources  *
     ******************************/

    // Hydrogen
    instance.hydrogenT1 = $.extend({}, baseProducerBuilding, {
        name: '手工业氢气收集器',
        desc: '绕木星飞行并收集氢气，压缩成可运回基地的燃料罐。',
        resource: 'hydrogen',
        resourcePerSecond: {
            'hydrogen': 1
        },
        cost: {
            'lunarite': 6000,
            'titanium': 4800
        }
    });

    instance.hydrogenT2 = $.extend({}, baseProducerBuilding, {
        name: '工业气体磁选机',
        desc: '用强磁场聚集大气氢，提高氢燃料罐的灌装速度。',
        resource: 'hydrogen',
        resourcePerSecond: {
            'energy': -63,
            'hydrogen': 5
        },
        cost: {
            'lunarite': 10800,
            'titanium': 9600,
            'silicon': 6600
        }
    });

    instance.hydrogenT3 = $.extend({}, baseProducerBuilding, {
        name: '行星电解槽群',
        desc: '在稳定供电下电解水，为行星工业批量生产氢燃料。',
        resource: 'hydrogen',
        resourcePerSecond: {
            'energy': -234,
            'hydrogen': 28
        },
        cost: {
            'silver': 37200,
            'gold': 34200,
            'silicon': 25800
        }
    });

    instance.hydrogenT4 = $.extend({}, baseProducerBuilding, {
        name: '量子氢矿开采舰',
        desc: '直接从气态巨行星的深层大气中开采氢——不知为何，它确实能用。',
        resource: 'hydrogen',
        resourcePerSecond: {
            'energy': -613,
            'hydrogen': 113
        },
        cost: {
            'lunarite': 172000,
            'methane': 134000,
            'meteorite': 710
        }
    });

    // Helium
    instance.heliumT1 = $.extend({}, baseProducerBuilding, {
        name: '手工业氦-3无人机',
        desc: '在土星大气中寻找富含氦-3的区域并缓慢采集。',        resource: 'helium',
        resourcePerSecond: {
            'helium': 1
        },
        cost: {
            'lunarite': 8400,
            'titanium': 6000
        }
    });

    instance.heliumT2 = $.extend({}, baseProducerBuilding, {
        name: '工业氦-3运输舰',
        desc: '大型运输舰装载氦-3燃料罐，从土星穿越真空运回基地。',
        resource: 'helium',
        resourcePerSecond: {
            'energy': -72,
            'helium': 11
        },
        cost: {
            'lunarite': 12600,
            'titanium': 10200,
            'silicon': 8400
        }
    });

    instance.heliumT3 = $.extend({}, baseProducerBuilding, {
        name: '行星形态压缩机',
        desc: '把氦-3高密度压缩进标准燃料罐，大幅提升运输效率。',
        resource: 'helium',
        resourcePerSecond: {
            'energy': -248,
            'helium': 57
        },
        cost: {
            'lunarite': 63000,
            'titanium': 43800,
            'silicon': 35400
        }
    });

    instance.heliumT4 = $.extend({}, baseProducerBuilding, {
        name: '量子气巨星掠取舰',
        desc: '飞进气态巨行星大气，张开量子收集场——本质上仍是一只极大的桶。',
        resource: 'helium',
        resourcePerSecond: {
            'energy': -670,
            'helium': 232
        },
        cost: {
            'lunarite': 255000,
            'titanium': 173000,
            'meteorite': 770
        }
    });

    // Ice
    instance.iceT1 = $.extend({}, baseProducerBuilding, {
        name: '手工业深空冰镐',
        desc: '用冰镐开采冻结水，成本最低，速度也最慢。',
        resource: 'ice',
        resourcePerSecond: {
            'ice': 1
        },
        cost: {
            'lunarite': 17800,
            'gem': 19300
        }
    });

    instance.iceT2 = $.extend({}, baseProducerBuilding, {
        name: '工业低温钻机',
        desc: '耗电钻取深空冰，效率远高于人工冰镐。',
        resource: 'ice',
        resourcePerSecond: {
            'energy': -83,
            'ice': 9
        },
        cost: {
            'lunarite': 23900,
            'titanium': 21200,
            'silicon': 19600
        }
    });

    instance.iceT3 = $.extend({}, baseProducerBuilding, {
        name: '行星海洋冻结器',
        desc: '把行星海水处理成适合深空工程使用的高纯冰。',
        resource: 'ice',
        resourcePerSecond: {
            'energy': -397,
            'ice': 65
        },
        cost: {
            'lunarite': 117000,
            'titanium': 86000,
            'silicon': 73000
        }
    });

    instance.iceT4 = $.extend({}, baseProducerBuilding, {
        name: '量子极寒机器人',
        desc: '太阳系里最冷静的机器人，所到之处都变成标准深空冰。',
        resource: 'ice',
        resourcePerSecond: {
            'energy': -1135,
            'ice': 278
        },
        cost: {
            'wood': 379000,
            'helium': 14000,
            'meteorite': 1500
        }
    });

    // Meteorite
    instance.meteoriteT1 = $.extend({}, baseProducerBuilding, {
        name: '手工业陨星合金炉',
        desc: '消耗等离子核心，小批量熔炼适合深空结构的陨星合金。',
        resource: 'meteorite',
        resourcePerSecond: {
            'plasma': -3,
            'meteorite': 1
        },
        cost: {
            'lunarite': 100000,
            'silicon': 60000
        }
    });

    instance.meteoriteT2 = $.extend({}, baseProducerBuilding, {
        name: '工业陨星捕获网',
        desc: '以耐辐射纳米纤维捕获小行星，再用等离子核心将其精炼为陨星合金。',
        resource: 'meteorite',
        resourcePerSecond: {
            'plasma': -21,
            'meteorite': 8
        },
        cost: {
            'lunarite': 940000,
            'uranium': 490000,
            'silicon': 510000
        }
    });

    // Research
    instance.scienceT1 = $.extend({}, baseProducerBuilding, {
        name: '手工业皇家机械局',
        desc: '建立小型实验作坊，每秒整理1份科研档案。',
        resource: 'science',
        resourcePerSecond: {
            'science': 1
        },
        cost: {
            'metal': 20,
            'gem': 15,
            'wood': 10
        }
    });

    instance.scienceT2 = $.extend({}, baseProducerBuilding, {
        name: '工业皇家科学院',
        desc: '建立制度化实验室，每秒整理1份科研档案。',
        resource: 'science',
        resourcePerSecond: {
            'science': 1
        },
        cost: {
            'metal': 1000,
            'gem': 200,
            'wood': 500
        }
    });

    instance.scienceT3 = $.extend({}, baseProducerBuilding, {
        name: '行星联合研究院',
        desc: '汇集全球与行星基地的学者，每秒整理10份科研档案。',
        resource: 'science',
        resourcePerSecond: {
            'science': 10
        },
        cost: {
            'metal': 17000,
            'gem': 4700,
            'wood': 9600
        }
    });

    // Solar System
    instance.rocketFuelT1 = $.extend({}, baseProducerBuilding, {
        name: '手工业航天化工作坊',
        desc: '以早期化工设备调配并灌装火箭燃料。',
        resource: 'rocketFuel',
        resourcePerSecond: {
            'rocketFuel': 1
        },
        cost: {
            'metal': 1000,
            'gem': 750,
            'wood': 500
        }
    });

    instance.rocketFuelT2 = $.extend({}, baseProducerBuilding, {
        name: '工业氧化剂反应室',
        desc: '比普通化工厂更快、更高效地配制火箭燃料。',
        resource: 'rocketFuel',
        resourcePerSecond: {
            'rocketFuel': 2
        },
        cost: {
            'metal': 12000,
            'gem': 8300,
            'wood': 6800
        }
    });

    instance.rocketFuelT3 = $.extend({}, baseProducerBuilding, {
        name: '行星肼燃料催化器',
        desc: '利用甲烷等原料加速肼类反应，大批量制造火箭燃料。',
        resource: 'rocketFuel',
        resourcePerSecond: {
            'rocketFuel': 20
        },
        cost: {
            'titanium': 140000,
            'silicon': 96300,
            'gold': 78600
        }
    });
    
    return instance;
}());
