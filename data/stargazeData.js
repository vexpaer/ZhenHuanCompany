Game.stargazeCategoryData = (function () {

    var instance = {};

    instance.general = {
        title: '时间线遗产',
        category: 'general'
    };

    instance.faction = {
        title: '外星文明遗产',
        category: 'faction',
    };

    return instance;

}());

Game.stargazeData = (function(){

	var instance = {};

	instance.intro = {
		name: "时间线遗产",
		para1: '“宇宙凤座已立，万星来朝。你以为征途已经结束，却发现时间长河之外仍有无数尚未统治的宇宙。”',
		para2: '远古霸主的意识跨越星海传来：“甄嬛，你已从碎玉轩走到群星之巅，但一条时间线的伟业还远远不够。”',
		para3: '“重启时间线，你将失去眼前的帝国，却能带着知识、经验与暗物质结晶再次醒来。”',
		para4: '“每一次重启都会令新的帝国更快崛起。宫墙、地球、太阳与银河，都将再次成为你的阶梯。”',
		para5: '“去吧，让每一条时间线都铭记同一个尊号——宇宙皇帝甄嬛。”',
		category: "general",
		unlocked: true
	};

	instance.darkMatter = {
		name: "暗物质结晶",
		desc: "这里显示已持有的暗物质结晶，以及本次时间线重启预计获得的数量（括号内）。结晶可用于购买永久遗产。",
		current: 0,
		count: 0,
		category: "general",
		unlocked: true
	};

	instance.carnelian = {
		name: "赤晶自由联邦",
		desc: "由赤晶母星的反抗者建立，长期与普拉斯尼亚帝国交战。他们留下的遗产偏重主动采集与舰队攻势。",
		category: "faction",
		opinion: 0,
		unlocked: true
	};

	instance.prasnian = {
		name: "普拉斯尼亚帝国",
		desc: "银河中的古老强权，擅长恒星采能结构与帝国超级工程，其遗产可降低巨构成本。",
		category: "faction",
		opinion: 0,
		unlocked: true
	};

	instance.hyacinite = {
		name: "风信晶学术共同体",
		desc: "崇尚科学与知识共享的硅基文明，其遗产可强化科研档案生产与能源技术。",
		category: "faction",
		opinion: 0,
		unlocked: true
	};

	instance.kitrinos = {
		name: "基特里诺商贸同盟",
		desc: "由跨星系企业发展而来的贸易文明，其遗产偏重自动化、仓储与被动收益。",
		category: "faction",
		opinion: 0,
		unlocked: true
	};

	instance.moviton = {
		name: "莫维顿星际联合",
		desc: "奉行扩张主义的游牧文明，其遗产可改良火箭、合金生产与星际航行。",
		category: "faction",
		opinion: 0,
		unlocked: true
	};

	instance.overlord = {
		name: "远古霸主教团",
		desc: "侍奉未知远古意识的神秘文明，其遗产横跨所有技术领域。",
		category: "faction",
		opinion: 0,
		unlocked: true
	};


	return instance;

}());

Game.darkMatter = (function(){

	var instance = {};

	/************
	** DM Gain **
	************/

	instance.wonder = {
		name: "帝国超级工程",
		desc: "先驱者空间遗迹每完成一层可获得4枚暗物质结晶，最后一层只有一项工程，因此获得2枚。",
	};

	instance.sphere = {
		name: "皇家戴森球",
		desc: "在太阳系建成戴森球可获得15枚暗物质结晶；此后每在其他星系建成一座，可再获得5枚。"
	};

	instance.research = {
		name: "科研效率",
		desc: "任一可重复研究每累计购买25级，可获得2枚暗物质结晶。",
	};

	instance.rank = {
		name: "成就等级",
		desc: "每提升一个成就等级可获得2枚暗物质结晶，是前期最主要的结晶来源。",
	};

	instance.swarm = {
		name: "皇家戴森云",
		desc: "戴森云奖励按三角数计算：总数每越过1、3、6、10、15、21……中的一个门槛，就获得1枚暗物质结晶。",
	};

	return instance;

}());

Game.prestigeData = (function(){

	var instance = {};

	/************
	** General **
	************/

	instance.rebirth = {
		name: "时间线重启",
		desc: "重启会令你从碎玉轩重新开始，但保留未使用的暗物质结晶与已购买的永久遗产，从而更快重建帝国。<br><b>注意：每次重启都必须至少建成一座戴森球；所有永久遗产都会保留。</b>",
		cost: 0,
		category: "intro",
	};

	instance.respec = {
		name: "遗产重整",
		desc: "退还全部永久遗产并取回暗物质结晶。远古霸主最初提供3次免费重整，此后每完成3次时间线重启增加1次。<br><b>注意：遗产赠予的设施会被移除，包括全部第五代机械；若拥有初始仓储遗产，仓储上限也会按比例恢复。</b>",
		cost: 0,
		category: "intro",
	};

	instance.increaseProd1 = {
		name: "暗物质共振",
		desc: "每持有1枚未使用的暗物质结晶，所有物资（含科研档案）产量提高1%。",
		cost: 30,
		category: "darkMatter",
		onApply: function(){
	        dmBoost += 0.01;
	    },
	    remove: function(){
	    	dmBoost -= 0.01;
	    },
		achieved: false,
	};

	/**************
	** Carnelian **
	**************/

	instance.empowerManualGains = {
		name: "强化御前征调",
		desc: "所有手动获取按钮每次获得20单位物资，而非1单位。",
		cost: 5,
		category: "carnelian",
		opinion: 3,
		onApply: function(){
			// old
			gainNum = 20;
			for(var resource in RESOURCE){
				if(RESOURCE[resource] != "science")$('#' + RESOURCE[resource] + 'Gain').text(gainNum);
			}

			// new
			// for(var id in Game.resources.entries){
			// 	Game.resources.entries[id].perClick = 20;
			// 	Game.resources.entries[id].displayNeedsUpdate = true;
			// }
		},
		remove: function(){
	    	gainNum = 1;
			for(var resource in RESOURCE){
				if(RESOURCE[resource] != "science")$('#' + RESOURCE[resource] + 'Gain').text(gainNum);
			}
	    },
		achieved: false
	};

	instance.startingStorage = {
		name: "时间线初始仓储",
		desc: "重启后所有物资初始储量上限提高至6,400；若原上限更高则不受影响。",
		cost: 8,
		category: "carnelian",
		opinion: 6,
		onApply: function(){
			// old
			var newStorage = 6400;
			for(var i = 0; i < resources.length; i++){
				if(window[resources[i] + "Storage"] <= 6400){
					window[resources[i] + "Storage"] = newStorage;
					window[resources[i] + "NextStorage"] = newStorage * 2;
				}
			}

			// new
		},
		remove: function(){
	    	for(var i = 0; i < resources.length; i++){
				if(window[resources[i] + "Storage"] <= 6400){
					window[resources[i] + "Storage"] = 50;
					window[resources[i] + "NextStorage"] = 50 * 2;
				} else {
					window[resources[i] + "Storage"] /= 128;
					window[resources[i] + "NextStorage"] /= 128;
				}
			}
	    },
		achieved: false
	};

	instance.storageDiscount = {
		name: "仓储标准化",
		desc: "所有仓储扩建所需的主资源由100%降低至75%。",
		cost: 21,
		category: "carnelian",
		opinion: 14,
		onApply: function(){
			// old
			storagePrice -= 0.25;

			// new
		},
		remove: function(){
	    	storagePrice += 0.25;
	    },
		achieved: false
	};

	/*************
	** Prasnian **
	*************/

	instance.T3Plasma = {
		name: "第三代等离子技术",
		desc: "解锁行星电子洪流炉。",
		cost: 11,
		category: "prasnian",
		opinion: 4,
		onApply: function(){
			document.getElementById("plasmaTier3").className = "";
		},
		remove: function(){
	    	document.getElementById("plasmaTier3").className = "hidden";
	    	bath = 0;
	    	updateCost();
	    },
		achieved: false
	};

	instance.floor1Discount = {
		name: "第一层工程折扣",
		desc: "先驱者空间遗迹第一层的所有超级工程成本降低15%。",
		cost: 16,
		category: "prasnian",
		opinion: 10,
		onApply: function(){
			floor1Price -= 0.15;
            updateWonderCost();
		},
		remove: function(){
	    	floor1Price += 0.15;
            updateWonderCost();
	    },
		achieved: false
	};

	instance.floor23Discount = {
		name: "第二、三层工程折扣",
		desc: "先驱者空间遗迹第二层与第三层的所有超级工程成本降低20%。",
		cost: 19,
		category: "prasnian",
		opinion: 15,
		onApply: function(){
			floor23Price -= 0.2;
			updateWonderCost();
		},
		remove: function(){
	    	floor23Price += 0.2;
            updateWonderCost();
	    },
		achieved: false
	};

	instance.autoEmc = {
		name: "自动质能转换",
		desc: "勾选一种质能转换物资后，每秒自动将其补充至储量上限。",
		cost: 24,
		category: "prasnian",
		opinion: 17,
		onApply: function(){
			var updateList = document.getElementsByClassName("autoEmcHide");
			for(var i = updateList.length-1; i >= 0; i--){
				updateList[i].className = "autoEmcHide";
			}
		},
		remove: function(){
	    	var updateList = document.getElementsByClassName("autoEmcHide");
			for(var i = updateList.length-1; i >= 0; i--){
				updateList[i].className = "autoEmcHide hidden";
			}
	    },
		achieved: false
	}

	/**************
	** Hyacinite **
	**************/

	instance.startingLabs = {
		name: "初始皇家机械局",
		desc: "每次时间线重启后获得20座第一代科研设施。",
		cost: 7,
		category: "hyacinite",
		opinion: 3,
		rebirthStart: {lab:20},
		onApply: function(){
			lab += 20;
		},
		remove: function(){
	    	lab -= 20
	    },
		achieved: false
	};

	instance.labDiscount = {
		name: "科研设施折扣",
		desc: "第二代及以上科研设施的成本降低20%。",
		cost: 16,
		category: "hyacinite",
		opinion: 12,
		onApply: function(){
			// old
			labT2PlusMulti -= 0.2;
			updateLabCost();

			// new
		},
		remove: function(){
            labT2PlusMulti += 0.2;
			updateLabCost();
	    },
		achieved: false
	};

	instance.T5Labs = {
		name: "第五代科研设施",
		desc: "解锁星际皇家科研卫星站。",
		cost: 24,
		category: "hyacinite",
		opinion: 14,
		onApply: function(){
			document.getElementById("labTier5").className = "";
		},
		remove: function(){
	    	document.getElementById("labTier5").className = "hidden";
	    	labT5 = 0;
	    	updateLabCost();
	    },
		achieved: false
	};

	instance.energyEff = {
		name: "能源效率上限",
		desc: "能源利用效率的研究上限由25%提高至50%。",
		cost: 36,
		category: "hyacinite",
		opinion: 25,
		onApply: function(){
			Game.tech.entries["energyEfficiencyResearch"].maxLevel += 25;
		},
		remove: function(){
	    	Game.tech.entries["energyEfficiencyResearch"].maxLevel = 25;
	    },
		achieved: false
	};


	/*************
	** Kitrinos **
	*************/

	instance.T1Discount = {
		name: "第一代机械折扣",
		desc: "物资页面中所有第一代生产机械的成本降低10%。",
		cost: 8,
		category: "kitrinos",
		opinion: 4,
		onApply: function(){
			T1Price -= 0.1;
		},
		remove: function(){
	    	T1Price += 0.1;
	    },
		achieved: false
	};

	instance.T5Batteries = {
		name: "第五代电池组",
		desc: "解锁满足星际帝国储能需求的第五代电池组。",
		cost: 14,
		category: "kitrinos",
		opinion: 17,
		onApply: function(){
			document.getElementById("batteriesT5").className = "";
		},
		remove: function(){
	    	document.getElementById("batteriesT5").className = "hidden";
	    	batteryT5 = 0;
	    	updateCost();
	    },
		achieved: false
	};

	instance.T5Machines = {
		name: "第五代星际机械",
		desc: "解锁用于大规模生产物资的第五代星际机械。",
		cost: 35,
		category: "kitrinos",
		opinion: 20,
		onApply: function(){
			unlockTier5();
		},
		remove: function(){
	    	removeTier5();
	    },
		achieved: false
	};

	// instance.recycling = {
	// 	name: "Recycling",
	// 	desc: "Instead of destroying machines, recycle them for 50% of the cost!",
	// 	cost: 29,
	// 	category: "hyacinite",
	// 	achieved: false
	// };

	/************
	** Moviton **
	************/

	instance.chemicalBoost = {
		name: "航天化工增产",
		desc: "每座航天化工厂的火箭燃料产量提高100%。",
		cost: 11,
		category: "moviton",
		opinion: 7,
		onApply: function(){
			chemicalBoost += 1;
		},
		remove: function(){
	    	chemicalBoost -= 1;
	    },
		achieved: false
	};

	instance.rocketDiscount = {
		name: "星际飞船折扣",
		desc: "皇家星际飞船部件成本降低35%。",
		cost: 23,
		category: "moviton",
		opinion: 28,
		onApply: function(){
			rocketPrice -= 0.35;
		},
		remove: function(){
	    	rocketPrice += 0.35;
	    },
		achieved: false
	};

	instance.meteoriteTier3 = {
		name: "第三代陨星合金生产",
		desc: "解锁行星粉碎机。",
		cost: 37,
		category: "moviton",
		opinion: 29,
		onApply: function(){
			document.getElementById("meteoriteTier3").className = "";
		},
		remove: function(){
	    	document.getElementById("meteoriteTier3").className = "hidden";
	    	smasher = 0;
			updateCost();
	    },
		achieved: false
	}

	instance.meteoriteTier4 = {
		name: "第四代陨星合金生产",
		desc: "解锁星云合成器。",
		cost: 49,
		category: "moviton",
		opinion: 36,
		onApply: function(){
			document.getElementById("meteoriteTier4").className = "";
		},
		remove: function(){
	    	document.getElementById("meteoriteTier4").className = "hidden";
	    	nebulous = 0;
			updateCost();
	    },
		achieved: false
	}

	// instance.spaceElevator = {
	// 	name: "Space Elevator",
	// 	desc: "Build a giant elevator to reduce antimatter costs by 20%",
	// 	cost: 42,
	// 	category: "moviton",
	// 	achieved: false
	// }

	/*************
	** Overlord **
	*************/

	return instance;

}());
