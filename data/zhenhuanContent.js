(function (global) {
    'use strict';

    var palaceResources = {
        silverTael: { name: '银两', icon: '银', era: 'palace', category: '宫廷库房', capacity: 50, manual: '核对月例', desc: '宫中月例、赏赐与采办结余，是碎玉轩最基础的流通物资。' },
        jewelry: { name: '珠宝', icon: '珠', era: 'palace', category: '宫廷库房', capacity: 50, manual: '拣选珠宝', desc: '可以重新镶嵌、赏赐或折价的珍珠与宝石。' },
        palaceWood: { name: '木料', icon: '木', era: 'palace', category: '宫廷库房', capacity: 50, manual: '清点木料', desc: '梁柱、门窗和家具所用的实木材料。' },
        silk: { name: '宫缎', icon: '缎', era: 'palace', category: '宫廷库房', capacity: 50, manual: '裁取宫缎', desc: '按宫中规制织染的成匹绸缎，用于针线房、赏赐和六宫名册。' },
        spice: { name: '香料', icon: '香', era: 'palace', category: '宫廷库房', capacity: 50, manual: '研配香料', desc: '可称量、研磨和封存的花材香粉，是调查欢宜香与接管香药库的实物。' },
        herb: { name: '药材', icon: '药', era: 'palace', category: '宫廷库房', capacity: 50, manual: '拣选药材', desc: '由太医院验收的成包药材，可用于复核香方和建立皇家药材仓。' },
        classics: { name: '典籍', icon: '典', era: 'palace', category: '宫廷库房', capacity: 50, manual: '誊录典籍', desc: '誊写成册的经史、医案和宫中旧档，既是知识也是可以核验的证据。' },
        token: { name: '腰牌', icon: '令', era: 'palace', category: '宫廷库房', capacity: 50, manual: '核验腰牌', desc: '记录持有人与出入权限的实体凭证，用于调动宫人和接通内务府渠道。' }
    };

    var industrialResources = {
        energy: { name: '蓄电池', icon: '电', era: 'earth', category: '动力与燃料', capacity: 50, manual: '手摇充电' },
        plasma: { name: '等离子核心', icon: '离', era: 'interstellar', category: '高能物资', capacity: 50, manual: '约束等离子体' },
        uranium: { name: '铀燃料棒', icon: '铀', era: 'solar', category: '动力与燃料', capacity: 50, manual: '封装燃料棒' },
        lava: { name: '地热矿浆罐', icon: '热', era: 'solar', category: '动力与燃料', capacity: 50, manual: '灌装矿浆' },
        oil: { name: '石油桶', icon: '油', era: 'earth', category: '地球工业物资', capacity: 50, manual: '泵取石油' },
        metal: { name: '钢材', icon: '钢', era: 'earth', category: '地球工业物资', capacity: 50, manual: '轧制钢材' },
        gem: { name: '工业晶体', icon: '晶', era: 'earth', category: '地球工业物资', capacity: 50, manual: '筛选晶体' },
        charcoal: { name: '煤炭', icon: '煤', era: 'earth', category: '地球工业物资', capacity: 50, manual: '开采煤炭' },
        wood: { name: '木材', icon: '材', era: 'earth', category: '地球工业物资', capacity: 50, manual: '加工木材' },
        silicon: { name: '硅晶圆', icon: '硅', era: 'earth', category: '地球工业物资', capacity: 50, manual: '切割晶圆' },
        lunarite: { name: '月岩', icon: '月', era: 'solar', category: '太阳系物资', capacity: 50, manual: '采集月岩' },
        methane: { name: '甲烷罐', icon: '烷', era: 'solar', category: '太阳系物资', capacity: 50, manual: '压缩甲烷' },
        titanium: { name: '钛合金', icon: '钛', era: 'solar', category: '太阳系物资', capacity: 50, manual: '熔炼钛合金' },
        gold: { name: '金锭', icon: '金', era: 'earth', category: '帝国储备', capacity: 50, manual: '铸造金锭' },
        silver: { name: '白银', icon: '白', era: 'earth', category: '帝国储备', capacity: 50, manual: '提炼白银' },
        hydrogen: { name: '氢燃料罐', icon: '氢', era: 'solar', category: '太阳系物资', capacity: 50, manual: '液化氢气' },
        helium: { name: '氦-3燃料罐', icon: '氦', era: 'solar', category: '太阳系物资', capacity: 50, manual: '分离氦-3' },
        ice: { name: '深空冰', icon: '冰', era: 'solar', category: '太阳系物资', capacity: 50, manual: '切取深空冰' },
        meteorite: { name: '陨星合金', icon: '陨', era: 'solar', category: '太阳系物资', capacity: 50, manual: '回收陨星' },
        science: { name: '科研档案', icon: '研', era: 'palace', category: '科技档案', capacity: Infinity, manual: '整理档案', panel: 'technology', storageMode: 'unlimited' },
        rocketFuel: { name: '火箭燃料', icon: '燃', era: 'earth', category: '动力与燃料', capacity: Infinity, manual: '调配燃料', storageMode: 'unlimited' },
        antimatter: { name: '反物质容器', icon: '反', era: 'interstellar', category: '高能物资', capacity: 50, manual: '封存反物质' }
    };

    var palaceBuildings = {
        silverTaelT1: { name: '月例账房', desc: '核对宫中月例与赏赐，每秒入库一份银两。', resource: 'silverTael', tier: 1, era: 'palace', unlockRegion: 'suiyu', rps: { silverTael: 1 }, cost: { palaceWood: 10, silverTael: 15 } },
        silverTaelT2: { name: '内务府银库', desc: '接通内务府账路，稳定调拨宫廷银两。', resource: 'silverTael', tier: 2, era: 'palace', unlockRegion: 'yikun', rps: { silverTael: 6 }, cost: { silverTael: 180, token: 15, jewelry: 10 } },
        jewelryT1: { name: '首饰匣作坊', desc: '拆整旧首饰并重新镶嵌可用珠宝。', resource: 'jewelry', tier: 1, era: 'palace', unlockRegion: 'suiyu', rps: { jewelry: 1 }, cost: { silverTael: 30, palaceWood: 15 } },
        jewelryT2: { name: '造办处珠宝局', desc: '由造办处匠人按册制作珠宝首饰。', resource: 'jewelry', tier: 2, era: 'palace', unlockRegion: 'yikun', rps: { jewelry: 2 }, cost: { silverTael: 220, jewelry: 30, token: 10 } },
        palaceWoodT1: { name: '碎玉轩木作房', desc: '修整旧料并制作梁柱门窗。', resource: 'palaceWood', tier: 1, era: 'palace', unlockRegion: 'suiyu', rps: { palaceWood: 1 }, cost: { silverTael: 18, palaceWood: 8 } },
        palaceWoodT2: { name: '营造司料场', desc: '按营造司规格批量供应宫中木料。', resource: 'palaceWood', tier: 2, era: 'palace', unlockRegion: 'yikun', rps: { palaceWood: 5 }, cost: { silverTael: 150, token: 8, palaceWood: 40 } },
        silkT1: { name: '碎玉轩针线房', desc: '宫女裁剪绣制日常所用宫缎。', resource: 'silk', tier: 1, era: 'palace', unlockRegion: 'suiyu', rps: { silk: 1 }, cost: { silverTael: 25, palaceWood: 12, silk: 8 } },
        silkT2: { name: '江南织造局', desc: '通过内务府渠道调运成匹宫缎。', resource: 'silk', tier: 2, era: 'palace', unlockRegion: 'yikun', rps: { silk: 3 }, cost: { silverTael: 200, token: 10, silk: 35 } },
        spiceT1: { name: '小合香房', desc: '将花材与香粉研磨成可用香料。', resource: 'spice', tier: 1, era: 'palace', unlockRegion: 'yikun', rps: { spice: 1 }, cost: { silverTael: 45, herb: 10, palaceWood: 15 } },
        spiceT2: { name: '翊坤宫香药库', desc: '接管香药库后可按方稳定调配香料。', resource: 'spice', tier: 2, era: 'palace', unlockRegion: 'yikun', rps: { spice: 3 }, cost: { silverTael: 240, token: 18, spice: 30 } },
        herbT1: { name: '太医院药柜', desc: '医官按药方拣选炮制药材。', resource: 'herb', tier: 1, era: 'palace', unlockRegion: 'suiyu', rps: { herb: 1 }, cost: { silverTael: 35, palaceWood: 18 } },
        herbT2: { name: '皇家药材仓', desc: '从各地药商定期调入成箱药材。', resource: 'herb', tier: 2, era: 'palace', unlockRegion: 'yikun', rps: { herb: 3 }, cost: { silverTael: 210, token: 16, herb: 30 } },
        classicsT1: { name: '碎玉轩书房', desc: '抄写经史、医案与宫中旧档。', resource: 'classics', tier: 1, era: 'palace', unlockRegion: 'suiyu', rps: { classics: 1 }, cost: { silverTael: 30, palaceWood: 20, silk: 5 } },
        classicsT2: { name: '皇家典籍馆', desc: '召集翰林整理典籍与技术档案。', resource: 'classics', tier: 2, era: 'palace', unlockRegion: 'jingren', rps: { classics: 3 }, cost: { silverTael: 260, token: 18, classics: 35 } },
        tokenT1: { name: '宫门验牌处', desc: '核验宫人出入记录并回收可用腰牌。', resource: 'token', tier: 1, era: 'palace', unlockRegion: 'yikun', rps: { token: 1 }, cost: { silverTael: 60, palaceWood: 20, classics: 10 } },
        tokenT2: { name: '内务府行走处', desc: '统一签发各宫与各司使用的腰牌。', resource: 'token', tier: 2, era: 'palace', unlockRegion: 'jingren', rps: { token: 2 }, cost: { silverTael: 300, token: 25, jewelry: 20 } },
        scienceT1: { name: '碎玉轩书案', desc: '誊录账册、方书与见闻，每秒整理一份科研档案。', resource: 'science', tier: 1, era: 'palace', unlockRegion: 'suiyu', rps: { science: 1 }, cost: { silverTael: 20, jewelry: 5, palaceWood: 10 } },
        scienceT2: { name: '内务府档案房', desc: '调集书吏分类编目宫中档案，每秒整理六份科研档案。', resource: 'science', tier: 2, era: 'palace', unlockRegion: 'yikun', rps: { science: 6 }, cost: { silverTael: 480, jewelry: 45, silk: 90, classics: 120 } }
    };

    var regions = {
        suiyu: {
            name: '碎玉轩', era: 'palace', intro: '偏殿失修，月例有限。先把能落到手里的银两、珠宝与木料经营起来。',
            projects: [
                { id: 'repairHall', name: '修缮偏殿', desc: '修好漏雨屋顶与门窗，腾出第一间可用工房。', cost: { silverTael: 45, palaceWood: 24 }, reward: { resources: { jewelry: 8 }, archive: '碎玉轩偏殿修缮完毕，宫人终于有了安稳做事的地方。' } },
                { id: 'needleRoom', name: '建立针线房', desc: '置办绣架、剪尺与针线，建立第一处自动生产设施。', requires: ['repairHall'], cost: { silverTael: 65, palaceWood: 20, silk: 28 }, reward: { buildings: ['silkT1'], resources: { silk: 20 }, archive: '碎玉轩针线房开张，宫缎开始源源入库。' } },
                { id: 'openStudy', name: '开设书房', desc: '整理宫中旧档，培养能识字记账的可靠人手。', requires: ['needleRoom'], cost: { silverTael: 80, palaceWood: 30, classics: 22 }, reward: { buildings: ['classicsT1'], title: '莞贵人', archive: '书房灯火彻夜未熄，碎玉轩有了自己的耳目与账册。' } }
            ]
        },
        yikun: {
            name: '翊坤宫', era: 'palace', intro: '华妃掌握香药与内务府渠道。证据、宫人与库房缺一不可。',
            projects: [
                { id: 'investigateIncense', name: '调查欢宜香', desc: '用药材和典籍复核香方，保存每一件有形证物。', cost: { herb: 80, spice: 55, classics: 60 }, reward: { resources: { token: 18 }, archive: '欢宜香的配方与领用记录已经封存。' } },
                { id: 'recruitServants', name: '收拢宫人', desc: '以银两安置可信宫人，并用腰牌建立稳定联络。', requires: ['investigateIncense'], cost: { silverTael: 320, silk: 120, token: 35 }, reward: { resources: { classics: 80, jewelry: 40 }, title: '嬛嫔', archive: '翊坤宫内外的消息，如今都会先送到碎玉轩。' } },
                { id: 'takeStorehouse', name: '接管香药库', desc: '凭账册与证物接管库房，华妃失去最重要的财货渠道。', requires: ['recruitServants'], cost: { silverTael: 520, jewelry: 100, herb: 140, spice: 120, token: 70 }, reward: { buildings: ['spiceT2', 'herbT2'], resources: { silverTael: 300, token: 40 }, archive: '华妃败退，香药库与内务府调拨渠道归入新账。' } }
            ]
        },
        jingren: {
            name: '景仁宫', era: 'palace', intro: '最后的对手把持中宫。密信、联名与凤印将决定六宫归属。',
            projects: [
                { id: 'collectLetters', name: '收集密信', desc: '誊录往来书信并备份账册，形成无法销毁的证据链。', cost: { classics: 260, token: 110, silverTael: 650 }, reward: { resources: { jewelry: 120 }, archive: '景仁宫密信已分藏三处，任何一处都足以复原全案。' } },
                { id: 'sixPalacePetition', name: '取得六宫联名', desc: '以宫缎制成名册，凭腰牌逐宫取得具名支持。', requires: ['collectLetters'], cost: { silk: 300, jewelry: 180, token: 180, spice: 140 }, reward: { title: '熹贵妃', resources: { silverTael: 800 }, archive: '六宫联名送抵御前，中宫再无法把争端说成私怨。' } },
                { id: 'seizeSeal', name: '夺取凤印', desc: '以联名、密信和实物账册迫使中宫交出唯一凤印。', requires: ['sixPalacePetition'], cost: { silverTael: 1500, jewelry: 360, classics: 420, token: 260 }, reward: { storyItem: 'phoenixSeal', era: 'earth', resources: { metal: 320, wood: 260, charcoal: 180, gem: 100, science: 60 }, title: '紫禁城之主', archive: '凤印入手。宫门之外，更大的工业与疆域正在等待。' } }
            ]
        },
        capital: {
            name: '京城', era: 'earth', intro: '把宫廷账房升级为国家工业机构，建立机械、标准和科研制度。',
            projects: [
                { id: 'mechanicalBureau', name: '建立皇家机械局', desc: '统一图纸、量具和机械标准，开始成批制造蒸汽设备。', cost: { metal: 350, wood: 220, charcoal: 160, science: 80 }, reward: { tech: 'steamIndustry', archive: '皇家机械局挂牌，手工业第一次被纳入统一机械标准。' } },
                { id: 'standardsOffice', name: '设立度量衡总署', desc: '统一零件规格与质量检验，让跨地区机器可以互换维修。', requires: ['mechanicalBureau'], cost: { metal: 700, gem: 240, science: 180 }, reward: { resources: { science: 150 }, archive: '统一度量衡颁行，帝国工坊不再各造各的螺丝。' } },
                { id: 'capitalGrid', name: '铺设京城动力网', desc: '用蒸汽机和蓄电池为机械局、车站与研究室供能。', requires: ['standardsOffice'], cost: { metal: 1200, charcoal: 800, energy: 900, science: 260 }, reward: { tech: 'electricalGrid', title: '大清女皇', archive: '京城动力网点亮，工业生产开始连续运转。' } }
            ]
        },
        qing: {
            name: '大清疆域', era: 'earth', intro: '煤炭、钢铁、铁路与石油把分散的州府连接为一个工业市场。',
            projects: [
                { id: 'coalSteel', name: '煤钢联合工场', desc: '在矿区旁建设焦化、炼钢与轧制一体工场。', cost: { metal: 2400, charcoal: 1800, energy: 1200, science: 500 }, reward: { tech: 'steelMaking', resources: { metal: 900, gold: 250 }, archive: '煤钢联合工场投产，铁路所需钢轨有了稳定来源。' } },
                { id: 'imperialRailway', name: '皇家干线铁路', desc: '修建贯通主要工业区的干线铁路与货运站。', requires: ['coalSteel'], cost: { metal: 5200, wood: 2800, charcoal: 2200, gold: 200 }, reward: { resources: { oil: 700, science: 300 }, archive: '第一列皇家货运列车穿过帝国腹地。' } },
                { id: 'oilNetwork', name: '石油开采网络', desc: '建设钻井、储油罐、输油管与炼油厂。', requires: ['imperialRailway'], cost: { metal: 7600, energy: 4200, oil: 1600, science: 900 }, reward: { tech: 'petrochemistry', resources: { oil: 2200 }, archive: '石油桶沿铁路进入每一个工业区。' } }
            ]
        },
        eurasia: {
            name: '欧亚工业圈', era: 'earth', intro: '电气化、自动工厂与硅晶圆把帝国推入精密制造时代。',
            projects: [
                { id: 'electrification', name: '欧亚电气化', desc: '用区域电网连接港口、矿山、城市与工厂。', cost: { metal: 12000, energy: 18000, oil: 5500, science: 1800 }, reward: { tech: 'highVoltage', resources: { silicon: 1000 }, archive: '欧亚电网并网，夜间工厂依旧轰鸣。' } },
                { id: 'automaticFactories', name: '自动工厂群', desc: '以控制器、传送带与标准机械替代重复人工环节。', requires: ['electrification'], cost: { metal: 22000, energy: 26000, silicon: 4200, science: 3200 }, reward: { tech: 'automation', archive: '第一批自动工厂连续运行七十二小时，无须停线换班。' } },
                { id: 'waferProgram', name: '硅晶圆计划', desc: '建立提纯、光刻与封装线，为全球计算网络提供芯片。', requires: ['automaticFactories'], cost: { silicon: 12000, gem: 9000, gold: 1600, science: 6500 }, reward: { tech: 'microchips', resources: { science: 3000 }, archive: '皇家芯片厂交付首批硅晶圆。' } }
            ]
        },
        unitedEarth: {
            name: '地球联合帝国', era: 'earth', intro: '以工业标准、贸易结算与基础设施完成全球统一，战争只留下纪念碑。',
            projects: [
                { id: 'royalTrade', name: '皇家贸易结算网', desc: '以金锭、白银和统一工业标准建立全球结算体系。', cost: { gold: 5000, silver: 7000, silicon: 16000, science: 10000 }, reward: { resources: { gold: 2000, rocketFuel: 500 }, archive: '全球主要港口接入皇家贸易结算网。' } },
                { id: 'globalResearch', name: '全球研究院', desc: '连接各地大学、工厂试验室与观测站，共享科研档案。', requires: ['royalTrade'], cost: { energy: 80000, silicon: 26000, science: 22000, gold: 6000 }, reward: { tech: 'globalScience', resources: { science: 8000 }, archive: '全球研究院成立，重大实验开始跨洲协作。' } },
                { id: 'unifyEarth', name: '地球统一议定书', desc: '以工业产能、贸易信用和公共工程换取各地区加入。', requires: ['globalResearch'], cost: { metal: 120000, energy: 160000, oil: 45000, gold: 18000, science: 40000 }, reward: { title: '地球女皇', resources: { rocketFuel: 4000, science: 12000 }, archive: '地球统一议定书生效，人类第一次共享同一套工业与航天计划。' } }
            ]
        },
        spaceCenter: {
            name: '地球皇家航天中心', era: 'earth', intro: '把全球工业能力压缩进一枚运载火箭，真正离开地球。',
            projects: [
                { id: 'launchComplex', name: '建造皇家发射场', desc: '完成总装厂、试车台、测控网与深空天线。', cost: { metal: 180000, silicon: 60000, energy: 200000, science: 60000 }, reward: { tech: 'orbitalEngineering', resources: { rocketFuel: 8000 }, archive: '皇家发射场通过联合验收。' } },
                { id: 'carrierRocket', name: '总装运载火箭', desc: '制造发动机、贮箱、制导计算机与载荷舱。', requires: ['launchComplex'], cost: { metal: 260000, titanium: 0, silicon: 90000, rocketFuel: 18000, science: 90000 }, reward: { resources: { rocketFuel: 12000 }, archive: '运载火箭竖立在发射台，所有系统转入倒计时。' } },
                { id: 'firstLaunch', name: '执行首次发射', desc: '点火升空，开放真实太阳系与星图前置工程。', requires: ['carrierRocket'], requiresTech: 'orbitalEngineering', cost: { rocketFuel: 30000, energy: 260000, science: 120000 }, reward: { era: 'solar', title: '太阳系开拓者', flag: 'rocketLaunched', archive: '火箭越过卡门线。宫墙、国境与地平线都已留在身后。' } }
            ]
        },
        moon: { name: '月球', era: 'solar', intro: '第一座地外前哨，也是月岩工业的起点。', projects: [{ id: 'moonBase', name: '建立月面前哨', desc: '部署居住舱、采掘无人机与月岩仓。', cost: { rocketFuel: 45000, metal: 180000, silicon: 70000, science: 80000 }, reward: { unlockResources: ['lunarite'], resources: { lunarite: 12000 }, archive: '月面前哨投入运行，皇家疆域第一次延伸到地外天体。' } }] },
        mercury: { name: '水星', era: 'solar', intro: '靠近日冕的金属世界，适合建设高温采掘基地。', projects: [{ id: 'mercuryMine', name: '建设水星采掘站', desc: '使用耐热机器人开采钛矿、金属与工业晶体。', cost: { rocketFuel: 70000, lunarite: 24000, silicon: 18000, science: 120000 }, reward: { unlockResources: ['titanium', 'lava'], resources: { titanium: 12000, metal: 100000, gem: 50000, lava: 5000 }, archive: '水星采掘站在漫长晨昏线上开始作业。' } }] },
        venus: { name: '金星', era: 'solar', intro: '厚重大气层蕴藏甲烷与化工原料。', projects: [{ id: 'venusAerostat', name: '部署金星浮空站', desc: '在高层大气部署耐腐蚀浮空采集平台。', cost: { rocketFuel: 95000, titanium: 26000, silicon: 30000, science: 170000 }, reward: { unlockResources: ['methane'], resources: { methane: 30000, oil: 20000 }, archive: '金星浮空站在云海上方稳定巡航。' } }] },
        mars: { name: '火星', era: 'solar', intro: '建立长期殖民地与轨道精炼站。', projects: [{ id: 'marsColony', name: '建立火星殖民地', desc: '铺设温室、反应堆、居住区与轨道货运线。', cost: { rocketFuel: 130000, metal: 220000, titanium: 60000, science: 240000 }, reward: { unlockResources: ['uranium'], resources: { titanium: 70000, uranium: 12000 }, archive: '火星殖民地升起帝国旗帜，第一座轨道精炼站同步开机。' } }] },
        asteroid: { name: '小行星带', era: 'solar', intro: '密集天体提供陨星合金和贵金属。', projects: [{ id: 'asteroidDrones', name: '部署小行星无人机群', desc: '让无人机捕获、切割并拖运富矿小行星。', cost: { rocketFuel: 190000, titanium: 95000, silicon: 80000, science: 320000 }, reward: { unlockResources: ['meteorite'], resources: { meteorite: 50000, gold: 35000, silver: 50000 }, archive: '小行星无人机群组成第一条地外自动矿链。' } }] },
        jupiter: { name: '木星', era: 'solar', intro: '巨行星大气是氢燃料和高压材料的无尽海洋。', projects: [{ id: 'jupiterHarvester', name: '建造木星采气环', desc: '在高层大气投放耐压采集器与轨道中继站。', cost: { rocketFuel: 280000, titanium: 160000, meteorite: 90000, science: 450000 }, reward: { unlockResources: ['hydrogen', 'helium'], resources: { hydrogen: 160000, helium: 60000 }, archive: '木星采气环开始向内太阳系输送氢燃料罐。' } }] },
        saturn: { name: '土星', era: 'solar', intro: '行星环和卫星群适合氦-3与深空冰采集。', projects: [{ id: 'saturnRefinery', name: '建设土星轨道精炼站', desc: '将环物质、卫星冰和氦同位素就地精炼。', cost: { rocketFuel: 400000, titanium: 250000, hydrogen: 120000, science: 620000 }, reward: { unlockResources: ['ice'], resources: { helium: 180000, ice: 140000 }, archive: '土星轨道精炼站点亮行星环上方的船坞。' } }] },
        uranus: { name: '天王星', era: 'solar', intro: '遥远冰巨星为外太阳系提供甲烷和低温燃料。', projects: [{ id: 'uranusStation', name: '部署天王星低温站', desc: '以深空冰为屏蔽，收集低温甲烷与氢。', cost: { rocketFuel: 580000, titanium: 360000, ice: 180000, science: 850000 }, reward: { resources: { methane: 260000, hydrogen: 300000 }, archive: '天王星低温站接入皇家深空通信网。' } }] },
        neptune: { name: '海王星', era: 'solar', intro: '太阳系边缘的强风世界，是远航舰队的补给港。', projects: [{ id: 'neptunePort', name: '建设海王星补给港', desc: '建设燃料库、维修坞与深空导航阵列。', cost: { rocketFuel: 850000, titanium: 500000, hydrogen: 400000, science: 1200000 }, reward: { resources: { ice: 420000, helium: 240000 }, archive: '海王星补给港成为前往柯伊伯带的最后灯塔。' } }] },
        pluto: { name: '冥王星', era: 'solar', intro: '在极寒矮行星上验证长期封闭式基地。', projects: [{ id: 'plutoVault', name: '建造冥王星深空库', desc: '储存燃料、档案和星际工程备件。', cost: { rocketFuel: 1200000, ice: 600000, meteorite: 300000, science: 1700000 }, reward: { unlockResources: ['antimatter'], resources: { ice: 700000, antimatter: 1000 }, archive: '冥王星深空库封舱，星际工程有了可靠后方。' } }] },
        kuiper: { name: '柯伊伯带', era: 'solar', intro: '太阳系外围的小天体群隐藏着古老人工信号。', projects: [{ id: 'kuiperArray', name: '部署柯伊伯监听阵列', desc: '以数千个探测器定位异常人工信号。', cost: { rocketFuel: 1800000, ice: 900000, silicon: 700000, science: 2500000 }, reward: { resources: { meteorite: 800000, antimatter: 6000 }, archive: '监听阵列锁定一处不属于人类的空间结构。' } }] },
        precursor: { name: '先驱者空间遗迹', era: 'solar', intro: '沉睡在太阳系边缘的古代结构，内部保存着星门理论。', projects: [{ id: 'decodePrecursor', name: '破译先驱者档案', desc: '用科研档案与反物质供能，重建遗迹中的星门方程。', cost: { antimatter: 12000, science: 4200000, silicon: 1200000, meteorite: 1000000 }, reward: { tech: 'stargateTheory', archive: '先驱者档案显示：太阳可以成为通往银河的锚点。' } }] },
        solCenter: { name: '太阳恒星研究中心', era: 'solar', intro: '围绕太阳建设恒星研究中心、皇家星门与戴森结构。', projects: [{ id: 'royalStargate', name: '激活皇家星门', desc: '以太阳为锚点稳定曲率通道，开放银河疆域。', requiresTech: 'stargateTheory', cost: { antimatter: 30000, plasma: 0, meteorite: 1800000, science: 6500000, energy: 12000000 }, reward: { era: 'interstellar', flag: 'stargateActive', title: '银河摄政', resources: { antimatter: 20000, plasma: 5000 }, archive: '皇家星门首次开启，星海不再是一张只能仰望的地图。' } }] }
    };

    var regionOrder = ['suiyu', 'yikun', 'jingren', 'capital', 'qing', 'eurasia', 'unitedEarth', 'spaceCenter', 'moon', 'mercury', 'venus', 'mars', 'asteroid', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'kuiper', 'precursor', 'solCenter'];

    var techs = {
        /* 一项科技只产生一项明确解锁。科研档案成本则随时代显著增长。 */
        storageUpgrades: { name: '库房扩建法', desc: '允许各类实体物资扩建独立库房；每次须以整仓物资施工，完工后容量翻倍。', era: 'palace', cost: { science: 5 }, unlockStorage: true },
        palaceAdministration: { name: '宫务采办章程', desc: '建立疆域事务的登记与核验规程。', era: 'palace', requires: ['storageUpgrades'], cost: { science: 100, silverTael: 25, palaceWood: 15 }, unlockTabs: ['territory'] },
        weavingProcurement: { name: '织造采办', desc: '核定织造规格与采买渠道，开放宫缎入库。', era: 'palace', requires: ['palaceAdministration'], cost: { science: 400, silverTael: 60, jewelry: 15 }, unlockResources: ['silk'] },
        archiveCopying: { name: '宫籍誊录', desc: '制定抄录、校勘与封存规程，开放典籍整理。', era: 'palace', requires: ['weavingProcurement'], cost: { science: 1400, silverTael: 120, silk: 35 }, unlockResources: ['classics'] },
        herbalMedicineCatalog: { name: '太医院药目', desc: '核对药材产地、炮制法与验收标准，开放药材采办。', era: 'palace', requires: ['archiveCopying'], cost: { science: 3500, classics: 45, silverTael: 180 }, unlockResources: ['herb'] },
        incenseMateria: { name: '香料方物考', desc: '以药目和宫中旧方核对各类香料，开放香料采办。', era: 'palace', requires: ['herbalMedicineCatalog'], cost: { science: 8500, classics: 80, herb: 60, jewelry: 35 }, unlockResources: ['spice'] },
        palaceCredentials: { name: '宫门验牌制度', desc: '统一登记宫人身份与出入权限，开放腰牌核验。', era: 'palace', requires: ['incenseMateria'], cost: { science: 18000, classics: 140, spice: 100, silverTael: 300 }, unlockResources: ['token'] },

        industrialSurvey: { name: '帝国铁矿勘测', desc: '勘定可供近代高炉使用的铁矿，开放钢材生产。', era: 'earth', requiresProject: 'seizeSeal', cost: { science: 5000, silverTael: 500, palaceWood: 260 }, unlockResources: ['metal'] },
        imperialForestry: { name: '帝国林场规划', desc: '划定工业用材林与运输道路，开放木材生产。', era: 'earth', requires: ['industrialSurvey'], cost: { science: 9000, metal: 180, palaceWood: 320 }, unlockResources: ['wood'] },
        coalGeology: { name: '煤田地质勘察', desc: '确定主要煤层与竖井位置，开放煤炭生产。', era: 'earth', requires: ['imperialForestry'], cost: { science: 15000, metal: 320, wood: 260 }, unlockResources: ['charcoal'] },
        crystalGeology: { name: '工业晶体分选', desc: '制定工业晶体的勘探与分选标准，开放工业晶体生产。', era: 'earth', requires: ['coalGeology'], cost: { science: 25000, metal: 520, charcoal: 380 }, unlockResources: ['gem'] },
        steamIndustry: { name: '蒸汽发电', desc: '改良锅炉与发电机，开放蓄电池生产。', era: 'earth', requires: ['crystalGeology'], cost: { science: 40000, metal: 900, gem: 240, charcoal: 600 }, unlockResources: ['energy'] },
        steelMaking: { name: '金锭电解精炼', desc: '以电解和火法精炼分离黄金，开放金锭生产。', era: 'earth', requires: ['steamIndustry'], cost: { science: 65000, charcoal: 900, metal: 1400, energy: 1200 }, unlockResources: ['gold'] },
        silverRefining: { name: '白银精炼', desc: '建立含银矿石的分离和铸锭规程，开放白银生产。', era: 'earth', requires: ['steelMaking'], cost: { science: 100000, metal: 1900, gem: 700, energy: 2200 }, unlockResources: ['silver'] },
        electricalGrid: { name: '区域电网', desc: '建立单一的交流输电与负荷调度体系。', era: 'earth', requires: ['steamIndustry'], cost: { science: 130000, metal: 2400, energy: 4200 } },
        petrochemistry: { name: '石油分馏', desc: '完成钻探与分馏试验，开放石油桶生产。', era: 'earth', requires: ['silverRefining'], cost: { science: 175000, charcoal: 2500, energy: 5200, gold: 800 }, unlockResources: ['oil'] },
        highVoltage: { name: '硅料提纯', desc: '建立高纯硅料熊炼与晶圆切割标准，开放硅晶圆生产。', era: 'earth', requires: ['electricalGrid'], cost: { science: 240000, metal: 4500, energy: 9000, gem: 1800 }, unlockResources: ['silicon'] },
        automation: { name: '自动生产线', desc: '用传感器与控制器协调一条连续生产线。', era: 'earth', requires: ['highVoltage'], cost: { science: 340000, silicon: 6000, energy: 18000 } },
        microchips: { name: '硅晶圆光刻', desc: '制造用于自动控制的高密度芯片。', era: 'earth', requires: ['automation'], cost: { science: 480000, silicon: 15000, gem: 6500 } },
        globalScience: { name: '全球科研网络', desc: '建立一套跨洲共享实验数据的科研网络。', era: 'earth', requires: ['microchips'], cost: { science: 680000, silicon: 26000, gold: 6500 } },
        orbitalEngineering: { name: '火箭推进剂工程', desc: '制定火箭推进剂的调配与灌装标准，开放火箭燃料生产。', era: 'earth', requires: ['globalScience'], requiresProject: 'unifyEarth', cost: { science: 950000, metal: 70000, silicon: 38000 }, unlockResources: ['rocketFuel'] },

        lunarIndustry: { name: '月面工业', desc: '让采掘无人机在真空环境长期工作。', era: 'solar', requires: ['orbitalEngineering'], requiresProject: 'moonBase', cost: { science: 1000000, lunarite: 30000, silicon: 40000 } },
        nuclearPower: { name: '深空核动力', desc: '为远日点基地设计单一的长寿命裂变电源。', era: 'solar', requires: ['lunarIndustry'], cost: { science: 1800000, uranium: 20000, titanium: 40000 } },
        orbitalRefining: { name: '轨道精炼', desc: '在低重力环境建立矿物精炼流程。', era: 'solar', requires: ['lunarIndustry'], cost: { science: 3200000, meteorite: 50000, titanium: 70000 } },
        heliumFusion: { name: '氦-3聚变', desc: '以氦-3燃料罐驱动一类高功率聚变设施。', era: 'solar', requires: ['nuclearPower'], cost: { science: 6000000, helium: 100000, hydrogen: 140000 } },
        antimatterContainment: { name: '反物质封存', desc: '制造可运输的磁约束容器，开放反物质容器生产。', era: 'solar', requires: ['heliumFusion'], cost: { science: 12000000, energy: 4000000, silicon: 600000 }, unlockResources: ['antimatter'] },
        stargateTheory: { name: '等离子星门约束', desc: '为皇家星门制造标准化等离子核心，开放等离子核心生产。', era: 'solar', requires: ['antimatterContainment'], requiresProject: 'decodePrecursor', cost: { science: 24000000, antimatter: 14000, meteorite: 800000 }, unlockResources: ['plasma'] },

        warpNavigation: { name: '曲率航法', desc: '为皇家星舰计算一套安全曲率航线。', era: 'interstellar', requires: ['stargateTheory'], cost: { science: 30000000, antimatter: 40000, plasma: 14000 } },
        imperialFleet: { name: '皇家星舰舰队', desc: '建立一套皇家远征舰队的标准舰型。', era: 'interstellar', requires: ['warpNavigation'], cost: { science: 60000000, antimatter: 90000, titanium: 3500000 } },
        stellarHarvest: { name: '恒星采集器', desc: '建造从恒星风中捕获高能粒子的采集器。', era: 'interstellar', requires: ['warpNavigation'], cost: { science: 90000000, plasma: 70000, meteorite: 6000000 } },
        dysonSwarm: { name: '戴森建造群', desc: '建立一支部署太阳轨道采能卫星的自动建造群。', era: 'interstellar', requires: ['stellarHarvest'], cost: { science: 150000000, silicon: 10000000, meteorite: 11000000 } },
        galacticDiplomacy: { name: '文明臣服协议', desc: '制定一套外星文明加入帝国的臣服协议。', era: 'interstellar', requires: ['imperialFleet'], cost: { science: 240000000, gold: 15000000, antimatter: 220000 } }
    };

    var factions = {
        carnelian: { name: '红玉议庭', color: '#d85f62', desc: '重视仪式与舰队荣誉的晶体文明。' },
        prasnian: { name: '翠晶联邦', color: '#54b883', desc: '擅长生态工程和长期贸易的联邦。' },
        hyacinite: { name: '靛蓝会众', color: '#587fc7', desc: '以群体计算和冰卫星工业闻名。' },
        kitrinos: { name: '金辉商盟', color: '#d6a84b', desc: '掌握多条古老航路的星际商盟。' },
        moviton: { name: '紫动共同体', color: '#a876c4', desc: '把运动轨迹视作语言的流浪文明。' },
        overlord: { name: '黑曜霸权', color: '#7b8495', desc: '曾以武力支配边缘星系的军事政体。' }
    };

    var starNames = [
        '半人马座阿尔法', '巴纳德星', '狮子座赤焰星', '拉兰德二一一八五', '格利泽六五', '天狼星', '人马座远炬星', '罗斯二四八', '波江座艾普西隆', '拉卡伊九三五二',
        '室女座微光星', '宝瓶座三合星', '南河三', '天鹅座六十一', '斯特鲁维二三九八', '格鲁姆布里奇三十四', '南天巡天一二五九', '巨蟹座赤矮星', '印第安座艾普西隆', '天仓五',
        '格利泽一〇六一', '鲸鱼座青矮星', '卢坦星', '蒂加登星', '卡普坦星', '显微镜座赤星', '仙王座火炬星', '南天深巡一〇四八', '麒麟座微光星', '沃尔夫一〇六一',
        '格利泽四七三', '范马南星', '格利泽一', '广域红外一六三九', '卢坦一四三之二三', '南天星表七三一', '格利泽六八七', '格利泽六七四', '巡天六五八', '格利泽一〇〇二',
        '天鹅座红焰星', '格利泽一二四五', '狮子座耀星', '格利泽八三二', '波江座御夫星', '蝎虎座红星', '蛇夫座七十', '河鼓二', '格利泽一〇〇五', '格利泽一一一六',
        '格利泽四四五', '北天星表二六二', '南天星表八一六', '斯坦二〇五一', '格利泽二〇五', '卢坦三四七之一四', '蛇夫座四联星', '天棓增九', '罗斯四七', '卢坦二〇五之一二八',
        '卢坦六七四之一五', '格利泽五七〇', '南天星表九七一', '王良四伴星', '蛇夫座三十六', '北天星表四七七四', '皇家巡天七七〇三', '波江座八十二', '南天星表三七五', '巡天三七二',
        '格利泽七八四', '格利泽五八一', '飞马座双星', '天秤座红星', '格利泽三八七七', '御夫座耀星', '沃尔夫六二九', '格利泽一一二八', '格利泽六二五'
    ];

    var dysonStages = [
        { id: 'collectors', name: '日冕采集阵列', desc: '在太阳轨道部署第一批能量采集器。', cost: { metal: 12000000, silicon: 8000000, energy: 30000000, science: 12000000 } },
        { id: 'swarm', name: '戴森采能群', desc: '让数百万采能卫星形成可调度轨道群。', cost: { meteorite: 12000000, titanium: 9000000, silicon: 16000000, science: 26000000 } },
        { id: 'ring', name: '戴森结构环', desc: '建设覆盖主要轨道面的维护与输电环。', cost: { meteorite: 26000000, titanium: 20000000, plasma: 300000, science: 52000000 } },
        { id: 'sphere', name: '太阳戴森球', desc: '闭合太阳周围的采能结构并接入帝国电网。', cost: { meteorite: 60000000, titanium: 50000000, plasma: 900000, antimatter: 500000, science: 120000000 } }
    ];

    var throneStages = [
        { id: 'goldenRegister', name: '银河金册', desc: '以六大文明的具名星图编成银河疆域总册。', cost: { gold: 25000000, silver: 40000000, science: 80000000 } },
        { id: 'darkSeal', name: '暗物质凤印', desc: '用时空边界析出的暗物质结晶铸造最终凤印。', cost: { antimatter: 1200000, plasma: 1800000, meteorite: 80000000, science: 160000000 } },
        { id: 'tributePlatform', name: '万星朝觐台', desc: '在银河交通节点建设可容纳六大文明使团的巨构。', cost: { titanium: 120000000, silicon: 160000000, energy: 500000000, science: 300000000 } },
        { id: 'coronation', name: '宇宙加冕', desc: '当星门、戴森球、十二星系和六大阵营全部就位，举行最终加冕。', cost: { gold: 100000000, antimatter: 3000000, plasma: 4000000, science: 800000000 } }
    ];

    var storyDialogs = {
        opening: { title: '碎玉轩，账从零起', kicker: '序章 · 深宫一隅', body: '宫门在身后合拢，甄嬛只分得一座失修的碎玉轩，库中三样物资也都空空如也。先从一两银、一块木料做起，把这处偏殿经营成自己的根基。', continueLabel: '清点库藏' },
        suiyu: { title: '碎玉轩初定', kicker: '宫廷篇 · 根基初成', body: '漏雨的偏殿已经修妥，针线房与书房也各自有了灯火。碎玉轩不再只是容身之处，翊坤宫掌握的香药库与内务府渠道便成了下一步。', continueLabel: '前往翊坤宫' },
        yikun: { title: '香药库易主', kicker: '宫廷篇 · 香药易主', body: '欢宜香的账目与证物尽数归档，华妃失去香药库，也失去了号令宫人的财路。如今中宫仍握着最后的名分，景仁宫将是宫墙内的决胜之地。', continueLabel: '移步景仁宫' },
        jingren: { title: '凤印在手', kicker: '宫廷篇 · 凤印归位', body: '密信、六宫联名与实物账册一同送抵御前，凤印终于归入甄嬛掌中。宫墙内已无对手，宫门外的京城正等待一套能驱动天下的机器与制度。', continueLabel: '走出宫门' },
        capital: { title: '京城机器轰鸣', kicker: '地球篇 · 机器初鸣', body: '皇家机械局与统一度量衡落地，京城动力网第一次彻夜不息。仅凭一城还撑不起新的帝国，煤钢、铁路与石油必须铺向整个大清疆域。', continueLabel: '经略大清' },
        qing: { title: '山河接入铁轨', kicker: '地球篇 · 铁路贯域', body: '钢轨把矿区、油田与州府连成一体，分散的工坊开始按同一张图纸运转。下一场竞争不在宫门而在产能，欧亚工业圈的电气化已提上日程。', continueLabel: '拓展欧亚' },
        eurasia: { title: '欧亚彻夜有光', kicker: '地球篇 · 电流越洲', body: '电网跨越大陆，自动工厂与硅晶圆让帝国拥有了精密计算的能力。机器可以昼夜不停，但若要统筹整颗星球，还需让贸易与科研共同越过国界。', continueLabel: '统筹地球' },
        unitedEarth: { title: '地球同奉一诏', kicker: '地球篇 · 六合同轨', body: '统一议定书生效，地球第一次共享工业标准、贸易信用与研究网络。疆域已抵达海洋尽头，甄嬛把下一道诏令交给皇家航天中心：向天外起航。', continueLabel: '建设航天中心' },
        spaceCenter: { title: '火箭越过天门', kicker: '地球篇 · 越过天门', body: '运载火箭越过大气层，昔日宫墙与地球国境在舷窗中缩成一道弧线。第一枚地外印记将落在月球，那里会成为太阳系帝国的前哨。', continueLabel: '登陆月球' },
        moon: { title: '月面列入版图', kicker: '太阳系篇 · 月面落印', body: '月面前哨亮起灯火，月岩与无人机第一次列入皇家总账。更靠近太阳的水星藏着耐热金属，下一支采掘队将在晨昏线上落脚。', continueLabel: '启程水星' },
        mercury: { title: '晨昏线上的矿灯', kicker: '太阳系篇 · 逐日采矿', body: '水星采掘站经受住日冕炙烤，钛合金与地热矿浆开始装船。既有了耐高温材料，舰队便可进入金星云海，建立第一座浮空采集站。', continueLabel: '驶向金星' },
        venus: { title: '云海之上', kicker: '太阳系篇 · 云海设站', body: '浮空站稳在金星云层之上，甲烷与化工原料沿轨道送回帝国。下一站是火星，那里不只需要一座采集器，而要建立能够长期生活的殖民地。', continueLabel: '开拓火星' },
        mars: { title: '赤土新城', kicker: '太阳系篇 · 赤土立城', body: '温室、反应堆与轨道货运线在火星同时运行，地外居民第一次拥有真正的城市。为让殖民地持续扩张，小行星带的矿物必须接入自动采运链。', continueLabel: '部署采矿群' },
        asteroid: { title: '群星矿链', kicker: '太阳系篇 · 群石入库', body: '无人机群捕获富矿天体，陨星合金与贵金属如潮水般进入船坞。工业骨架已经齐备，舰队将驶向木星，从巨行星大气中取得远航燃料。', continueLabel: '进发木星' },
        jupiter: { title: '风暴中的燃料库', kicker: '太阳系篇 · 风暴取气', body: '木星采气环穿行于风暴上层，氢与氦燃料开始供应内太阳系。远处的土星环同时闪烁着冰与同位素信号，新的轨道精炼站该在那里升起。', continueLabel: '驶向土星' },
        saturn: { title: '环上炼星', kicker: '太阳系篇 · 星环炼物', body: '土星环上的精炼站接通船坞，氦-3与深空冰有了稳定产线。帝国补给线随之越过行星环，向倾斜自转的天王星继续延伸。', continueLabel: '深入外太阳系' },
        uranus: { title: '帝国抵达冰巨星', kicker: '太阳系篇 · 冰星前哨', body: '低温站在天王星轨道封存甲烷与氢，皇家通信网抵达更暗的深空。海王星的烈风之外便少有补给，必须先在那里建起远航舰队的港口。', continueLabel: '建设海王星港' },
        neptune: { title: '太阳边缘的灯塔', kicker: '太阳系篇 · 边疆灯塔', body: '燃料库、维修坞与导航阵列在海王星强风上方合为最后一盏灯。再往外，冥王星的极寒适合封存星际工程所需的一切物资与档案。', continueLabel: '前往冥王星' },
        pluto: { title: '极寒之库', kicker: '太阳系篇 · 极寒后方', body: '冥王星深空库完成封舱，第一批反物质也在磁场中安静悬浮。可靠后方已经备妥，柯伊伯带传来的异常信号却指向一个并非人类的造物。', continueLabel: '监听柯伊伯带' },
        kuiper: { title: '黑暗中的回声', kicker: '太阳系篇 · 黑暗来信', body: '数千个探测器拼出异常信号的方位，一座古老空间结构从黑暗中显形。它沉睡的时间远超人类文明，先驱者留下的档案或许藏着通往群星的门。', continueLabel: '登临先驱遗迹' },
        precursor: { title: '古老方程苏醒', kicker: '太阳系篇 · 先驱遗篇', body: '遗迹中的方程被逐项复原，太阳被标注为能够稳定曲率通道的天然锚点。帝国舰队随即回师日心轨道，太阳恒星研究中心将把理论铸成星门。', continueLabel: '回师太阳' },
        solCenter: { title: '银河门开', kicker: '银河篇 · 星门初开', body: '皇家星门以太阳为锚轰然开启，第一条曲率航道贯穿遥远星海。此后要面对的不再是无主天体，而是六大文明与亿万恒星——银河征服正式开始。', continueLabel: '征服银河' }
    };

    var achievements = [
        { id: 'firstProject', name: '偏殿初定', desc: '完成第一个地区项目。', test: 'projects', value: 1 },
        { id: 'palaceComplete', name: '凤印在手', desc: '取得唯一凤印并结束宫廷篇。', test: 'flag', value: 'phoenixSeal' },
        { id: 'industrial', name: '机器轰鸣', desc: '拥有二十五座生产设施。', test: 'buildings', value: 25 },
        { id: 'unitedEarth', name: '六合同轨', desc: '完成地球统一议定书。', test: 'project', value: 'unifyEarth' },
        { id: 'rocket', name: '越过天门', desc: '执行首次火箭发射。', test: 'flag', value: 'rocketLaunched' },
        { id: 'solarComplete', name: '日月入版图', desc: '抵达太阳恒星研究中心。', test: 'region', value: 'solCenter' },
        { id: 'stargate', name: '银河门开', desc: '激活皇家星门。', test: 'flag', value: 'stargateActive' },
        { id: 'firstStar', name: '第一颗臣星', desc: '控制首个恒星系统。', test: 'stars', value: 1 },
        { id: 'twelveStars', name: '十二星旌', desc: '控制十二个恒星系统。', test: 'stars', value: 12 },
        { id: 'sixFactions', name: '六使同殿', desc: '六个外星阵营各有至少一个受控星系。', test: 'factions', value: 6 },
        { id: 'dyson', name: '以日为灯', desc: '建成第一座太阳戴森球。', test: 'dyson', value: 1 },
        { id: 'coronation', name: '万星朝觐', desc: '成为宇宙皇帝甄嬛。', test: 'coronations', value: 1 },
        { id: 'secondTimeline', name: '似曾相识', desc: '开启第二条时间线。', test: 'timeline', value: 1 }
    ];

    global.ZHENHUAN_CONTENT = {
        product: 'zhenhuan-company',
        saveVersion: 1,
        saveKey: 'zhenhuanCompany.save.v1',
        baseStorageCapacity: 50,
        startingResources: ['silverTael', 'jewelry', 'palaceWood'],
        startingSystemResources: ['science'],
        resourceDiscoveries: [],
        eras: [
            { id: 'palace', name: '宫廷时代', title: '碎玉轩小筑', theme: 'palace' },
            { id: 'earth', name: '地球工业时代', title: '甄嬛地球集团', theme: 'industrial' },
            { id: 'solar', name: '太阳系时代', title: '太阳系帝国', theme: 'space' },
            { id: 'interstellar', name: '银河时代', title: '银河甄嬛皇朝', theme: 'space' },
            { id: 'universal', name: '宇宙加冕时代', title: '万星朝觐', theme: 'coronation' }
        ],
        resources: Object.assign({}, palaceResources, industrialResources),
        palaceResources: Object.keys(palaceResources),
        palaceBuildings: palaceBuildings,
        regions: regions,
        regionOrder: regionOrder,
        techs: techs,
        factions: factions,
        starNames: starNames,
        dysonStages: dysonStages,
        throneStages: throneStages,
        storyDialogs: storyDialogs,
        achievements: achievements,
        ranks: [
            { test: 'start', name: '碎玉轩答应' },
            { project: 'openStudy', name: '莞贵人' },
            { project: 'recruitServants', name: '嬛嫔' },
            { project: 'sixPalacePetition', name: '熹贵妃' },
            { project: 'seizeSeal', name: '紫禁城之主' },
            { project: 'capitalGrid', name: '大清女皇' },
            { project: 'unifyEarth', name: '地球女皇' },
            { project: 'firstLaunch', name: '太阳系开拓者' },
            { project: 'royalStargate', name: '银河摄政' },
            { coronated: true, name: '宇宙皇帝甄嬛' }
        ]
    };
}(window));
