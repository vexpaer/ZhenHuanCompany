Game.interstellarCategoryData = (function () {

    var instance = {};

    instance.general = {
        title: '银河疆域',
        category: 'general'
    };

    instance.faction = {
        title: '外星文明星系',
        category: 'faction',
    };

    return instance;

}());

Game.interstellarData = (function(){

	var instance = {};

	instance.comms = {
		name: '深空通信',
		desc: '在这里发现可前往的恒星系统。<br><b>提示：第一站半人马座阿尔法星距地球4.3光年，只有1台星际雷达扫描仪还不够。</b>',
		category: 'general',
		unlocked: false
	};

	instance.rocket = {
		name: '皇家星际飞船',
		desc: '在这里建造驶向群星的皇家运输飞船。',
		category: 'general',
		built: '尚未建造',
		unlocked: false
	};

	instance.antimatter = {
		name: '反物质容器',
		desc: '在这里生产星际航行燃料。反物质极不稳定，每控制一个恒星系统最多只能安全储存10万单位。<br><br><button class="btn btn-default" onclick="toggleAntimatter()">切换反物质生产 <span id="antimatterToggled">开启</span></button>',
		category: 'general',
		unlocked: false
	};

	instance.travel = {
		name: '星际远征',
		desc: '在这里向银河深处进发。探索后的恒星系统会归入所属外星文明页面，夺取控制权即可提高当地物资产量。距离后括号内的数字为航行所需反物质。',
		category: 'general',
		unlocked: false
	};

	instance.military = {
		name: '皇家星舰舰队',
		desc: '在这里组建用于星系征服的皇家舰队。舰队总战力、防御与速度由现役舰船共同决定。',
		category: 'general',
		unlocked: false
	};

	instance.carnelian = {
		name: "赤晶自由联邦",
		desc: "由赤晶母星的反抗者建立，长期与普拉斯尼亚帝国交战。他们推崇主动出击，提供的技术多用于强化即时采集与舰队攻势。",
		category: "faction",
		opinion: 0,
		unlocked: false
	};

	instance.prasnian = {
		name: "普拉斯尼亚帝国",
		desc: "目前银河中最强大的古老帝国，以维持既有秩序为首要目标。他们擅长恒星采能结构与帝国超级工程。",
		category: "faction",
		opinion: 0,
		unlocked: false
	};

	instance.hyacinite = {
		name: "风信晶学术共同体",
		desc: "由多个硅基学术城邦组成，崇尚科学、求真与技术进步，愿意接纳所有认同知识共享的文明。",
		category: "faction",
		opinion: 0,
		unlocked: false
	};

	instance.kitrinos = {
		name: "基特里诺商贸同盟",
		desc: "从跨星系企业成长为独立文明，以利润和贸易网络维系盟友，擅长自动化生产与离线收益。",
		category: "faction",
		opinion: 0,
		unlocked: false
	};

	instance.moviton = {
		name: "莫维顿星际联合",
		desc: "奉行扩张主义的游牧文明，经常在冲突双方之间谋利，掌握先进飞船建造与星际航行技术。",
		category: "faction",
		opinion: 0,
		unlocked: false
	};

	instance.overlord = {
		name: "远古霸主教团",
		desc: "侍奉未知远古意识的神秘文明，仿佛从银河之外俯视其余五方争端。他们掌握的遗产横跨所有技术领域。",
		category: "faction",
		opinion: 0,
		unlocked: false
	};

	return instance;

}());

Game.commsData = (function(){

	var instance = {};

	instance.astroBreakthrough = {
		entryName: 'astroBreakthrough',
		name: '星际理论突破',
		desc: '攻克星际航行理论的最后难题。此为一次性工程，可将探索半径提高5光年。',
		category: 'comms',
		unlocked: true,
		displayNeedsUpdate: true,
		max: 1,
		completed: false,
		cost: {
			'metal': 60000000000,
			'ice': 6000000000,
			'meteorite': 60000000
		},
		defaultCost: {
			'metal': 60000000000,
			'ice': 6000000000,
			'meteorite': 60000000
		}
	};

	instance.IRS = {
		entryName: 'IRS',
		name: '星际雷达扫描仪',
		desc: '以远古霸主教团提供的技术搜索深空恒星。每台扫描仪使探索半径提高1光年。',
		category: 'comms',
		unlocked: true,
		displayNeedsUpdate: true,
		cost: {
			'metal': 38600000000,
			'ice': 4320000000,
			'meteorite': 15800000
		},
		defaultCost: {
			'metal': 38600000000,
			'ice': 4320000000,
			'meteorite': 15800000
		}
	};

	return instance;

}());

Game.rocketData = (function(){

	var instance = {};

	instance.tier1Rocket = {
		name: '皇家星际飞船',
		desc: '可航行至银河系中的恒星，但无法在目标星系内的天体表面着陆。',
		category: 'rocket',
		max: 1,
		unlocked: true,
		built: false,
		displayNeedsUpdate: true,
		cost: {
			'shield': 50,
			'engine': 25,
			'aero': 15
		}
	};

	return instance;

}());

Game.rocketPartsData = (function(){

	var instance = {};

	instance.shield = {
		name: '辐射屏蔽装甲',
		entryName: 'shield',
		desc: '抵御恒星辐射与深空严寒，保护飞船中的乘员和设备。',
		category: 'rocketParts',
		max: 50,
		unlocked: true,
		displayNeedsUpdate: true,
		cost: {
			'lunarite': 100000,
			'titanium': 100000,
			'metal': 100000
		},
		defaultCost: {
			'lunarite': 100000,
			'titanium': 100000,
			'metal': 100000
		}
	};

	instance.engine = {
		name: '反物质引擎单元',
		entryName: 'engine',
		desc: '让物质与反物质受控湮灭，产生足以驶向群星的推进力。',
		category: 'rocketParts',
		max: 25,
		unlocked: true,
		displayNeedsUpdate: true,
		cost: {
			'silicon': 500000,
			'meteorite': 10000,
			'hydrogen': 250000
		},
		defaultCost: {
			'silicon': 500000,
			'meteorite': 10000,
			'hydrogen': 250000
		}
	};

	instance.aero = {
		name: '大气升降组件',
		entryName: 'aero',
		desc: '优化飞船在大气中的起降过程，降低空气阻力带来的风险。',
		category: 'rocketParts',
		max: 15,
		unlocked: true,
		displayNeedsUpdate: true,
		cost: {
			'silver': 200000,
			'ice': 300000,
			'gem': 250000
		},
		defaultCost: {
			'silver': 200000,
			'ice': 300000,
			'gem': 250000
		}
	};

	return instance;

}());

Game.antimatterData = (function(){

	var instance = {};

	instance.drive = {
		entryName: 'drive',
		name: '阿库别瑞曲率引擎',
		desc: '以高能等离子核心驱动时空曲率装置，制造并封装星际航行所需的反物质。',
		category: 'antimatter',
		unlocked: true,
		displayNeedsUpdate: true,
		resourcePerSecond: {
            'antimatter': 0.5,
            'plasma': -100,
            'ice': -12000
        },
		cost: {
			'silver': 163000000,
			'oil': 712000000,
			'meteorite': 12300000
		},
		defaultCost: {
			'silver': 163000000,
			'oil': 712000000,
			'meteorite': 12300000
		}
	};

	return instance;

}());

Game.militaryData = (function(){

	var instance = {};

	instance.scout = {
		entryName: 'scout',
		name: '皇家侦察舰',
		desc: '舰队中最小、最快且造价最低的舰船。单舰火力有限，集群作战时却足以致命。',
		category: 'military',
		unlocked: true,
		displayNeedsUpdate: true,
		stats: {
			'power': 3,
			'defense': 2,
			'speed': 15
		},
		cost: {
			'metal': 870000000,
			'gem': 420000000,
			'silver': 390000000
		},
		defaultCost: {
			'metal': 870000000,
			'gem': 420000000,
			'silver': 390000000
		}
	};

	instance.frigate = {
		entryName: 'frigate',
		name: '皇家护卫舰',
		desc: '比侦察舰更大、火力更强，但航速明显较慢，是早期舰队的可靠骨干。',
		category: 'military',
		unlocked: true,
		displayNeedsUpdate: true,
		stats: {
			'power': 5,
			'defense': 6,
			'speed': 12
		},
		cost: {
			'gold': 930000000,
			'lunarite': 6100000000,
			'meteorite': 13000000
		},
		defaultCost: {
			'gold': 930000000,
			'lunarite': 6100000000,
			'meteorite': 13000000
		}
	};

	instance.corvette = {
		entryName: 'corvette',
		name: '皇家轻巡舰',
		desc: '兼具火力与速度的中型舰船，防御稍弱，适合大规模编入皇家舰队。',
		category: 'military',
		unlocked: true,
		displayNeedsUpdate: true,
		stats: {
			'power': 8,
			'defense': 4,
			'speed': 10
		},
		cost: {
			'titanium': 1620000000,
			'ice': 1020000000,
			'silicon': 1140000000
		},
		defaultCost: {
			'titanium': 1620000000,
			'ice': 1020000000,
			'silicon': 1140000000
		}
	};

	instance.battlecruiser = {
		entryName: 'battlecruiser',
		name: '皇家战列巡洋舰',
		desc: '造价高昂的高级主力舰，在火力、防御与速度之间取得均衡。',
		category: 'military',
		unlocked: true,
		displayNeedsUpdate: true,
		stats: {
			'power': 15,
			'defense': 13,
			'speed': 9
		},
		cost: {
			'metal': 4900000000,
			'uranium': 2300000000,
			'hydrogen': 3100000000
		},
		defaultCost: {
			'metal': 4900000000,
			'uranium': 2300000000,
			'hydrogen': 3100000000
		}
	};

	instance.capitalship = {
		entryName: 'capitalship',
		name: '皇家帝国旗舰',
		desc: '以重型防御和巨炮构成舰队核心，强大但缓慢，会降低整个舰队的机动性。',
		category: 'military',
		unlocked: true,
		displayNeedsUpdate: true,
		stats: {
			'power': 57,
			'defense': 62,
			'speed': 5
		},
		cost: {
			'lunarite': 5300000000,
			'helium': 4600000000,
			'meteorite': 1700000000
		},
		defaultCost: {
			'lunarite': 5300000000,
			'helium': 4600000000,
			'meteorite': 1700000000
		}
	};

	return instance;

}());
