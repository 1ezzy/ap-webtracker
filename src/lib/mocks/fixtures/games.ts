import { itemClassifications } from 'archipelago.js';

const { progression, useful, trap } = itemClassifications;

export type MockItem = {
	name: string;
	// classification flags, omitted for filler items
	flags?: number;
	// how many copies go into the item pool, defaults to 1
	count?: number;
};

export type MockGame = {
	name: string;
	items: MockItem[];
	// name of the item used to pad the item pool until there is one item per location
	filler: string;
	locations: string[];
};

// Locations are real-sounding rather than exhaustive: enough rows for tables to scroll, plus a mix
// of item classifications so every item color is represented.

export const aLinkToThePast: MockGame = {
	name: 'A Link to the Past',
	items: [
		{ name: 'Progressive Sword', flags: progression, count: 4 },
		{ name: 'Progressive Glove', flags: progression, count: 2 },
		{ name: 'Hookshot', flags: progression },
		{ name: 'Moon Pearl', flags: progression },
		{ name: 'Fire Rod', flags: progression },
		{ name: 'Flippers', flags: progression },
		{ name: 'Lamp', flags: progression },
		{ name: 'Blue Boomerang', flags: useful },
		{ name: 'Progressive Armor', flags: useful, count: 2 },
		{ name: 'Bee Trap', flags: trap, count: 2 }
	],
	filler: 'Rupees (20)',
	locations: [
		"Link's House",
		"Link's Uncle",
		'Secret Passage',
		'Kakariko Tavern',
		'Kakariko Well - Top',
		'Kakariko Well - Left',
		"Blind's Hideout - Top",
		'Bottle Merchant',
		'Sick Kid',
		'Magic Bat',
		'Library',
		'Maze Race',
		'Mushroom',
		'Potion Shop',
		"King's Tomb",
		"Zora's Ledge",
		'King Zora',
		'Waterfall Fairy - Left',
		'Waterfall Fairy - Right',
		'Sahasrahla',
		"Sahasrahla's Hut - Left",
		'Eastern Palace - Big Chest',
		'Eastern Palace - Boss',
		'Desert Palace - Big Chest',
		'Desert Palace - Boss',
		'Tower of Hera - Big Key Chest',
		'Tower of Hera - Boss',
		'Master Sword Pedestal'
	]
};

export const hollowKnight: MockGame = {
	name: 'Hollow Knight',
	items: [
		{ name: 'Mothwing Cloak', flags: progression },
		{ name: 'Mantis Claw', flags: progression },
		{ name: 'Crystal Heart', flags: progression },
		{ name: 'Monarch Wings', flags: progression },
		{ name: "Isma's Tear", flags: progression },
		{ name: 'Vengeful Spirit', flags: progression },
		{ name: 'Simple Key', flags: progression, count: 3 },
		{ name: 'Pale Ore', flags: useful, count: 2 },
		{ name: 'Mask Shard', flags: useful, count: 4 },
		{ name: 'Mimic Grub', flags: trap }
	],
	filler: 'Geo Rock',
	locations: [
		"King's Pass - Fury of the Fallen",
		'Crossroads - Vengeful Spirit',
		'Crossroads - Brooding Mawlek',
		'Crossroads - Glowing Womb',
		'Greenpath - Mothwing Cloak',
		'Greenpath - Thorns of Agony',
		'Fungal Wastes - Mantis Claw',
		'Fungal Wastes - Spore Shroom',
		'Mantis Lords - Mark of Pride',
		'City of Tears - Soul Master',
		'City of Tears - Wanderer Journal',
		'City of Tears - Tower of Love',
		'Crystal Peak - Crystal Heart',
		'Crystal Peak - Deep Focus',
		'Resting Grounds - Dream Nail',
		'Royal Waterways - Flukenest',
		"Royal Waterways - Isma's Tear",
		'Deepnest - Mask Maker',
		'Deepnest - Sharp Shadow',
		'Ancient Basin - Monarch Wings',
		"Kingdom's Edge - Quick Slash",
		'The Hive - Hiveblood',
		"Queen's Gardens - Queen Fragment",
		'Howling Cliffs - Cyclone Slash'
	]
};

export const stardewValley: MockGame = {
	name: 'Stardew Valley',
	items: [
		{ name: 'Progressive Pickaxe', flags: progression, count: 4 },
		{ name: 'Progressive Fishing Rod', flags: progression, count: 3 },
		{ name: 'Bus Repair', flags: progression },
		{ name: 'Greenhouse', flags: progression },
		{ name: 'Rusty Key', flags: progression },
		{ name: 'Movement Speed Bonus', flags: useful, count: 2 },
		{ name: 'Stardrop', flags: useful },
		{ name: 'Rotten Food Trap', flags: trap, count: 2 }
	],
	filler: 'Resource Pack: 500 Money',
	locations: [
		'Spring Foraging Bundle',
		'Summer Foraging Bundle',
		'Construction Bundle',
		'Spring Crops Bundle',
		'Quality Crops Bundle',
		'Artisan Bundle',
		'River Fish Bundle',
		'Ocean Fish Bundle',
		"Blacksmith's Bundle",
		"Geologist's Bundle",
		"Chef's Bundle",
		'2,500g Bundle',
		'Egg Festival: Strawberry Seeds',
		'Fair Grange Display',
		'Level 1 Farming',
		'Level 5 Farming',
		'Level 5 Fishing',
		'Level 5 Mining',
		'The Mines Floor 20 Treasure',
		'The Mines Floor 60 Treasure',
		'The Mines Floor 100 Treasure',
		'Fishsanity: Legend',
		"Robin's Lost Axe",
		"Jodi's Request",
		'Cryptic Note',
		'Grandpa: 4 Candles'
	]
};

export const superMario64: MockGame = {
	name: 'Super Mario 64',
	items: [
		{ name: 'Power Star', flags: progression, count: 9 },
		{ name: 'Progressive Key', flags: progression, count: 2 },
		{ name: 'Wing Cap', flags: progression },
		{ name: 'Metal Cap', flags: progression },
		{ name: 'Vanish Cap', flags: progression }
	],
	filler: '1Up Mushroom',
	locations: [
		'BoB: Big Bob-Omb on the Summit',
		'BoB: Footrace with Koopa The Quick',
		'BoB: Shoot to the Island in the Sky',
		'WF: Chip Off Whomps Block',
		'WF: To the Top of the Fortress',
		'WF: Blast Away the Wall',
		'JRB: Plunder in the Sunken Ship',
		'JRB: Can the Eel Come Out to Play?',
		"CCM: Slip Slidin' Away",
		"CCM: Li'l Penguin Lost",
		'BBH: Go on a Ghost Hunt',
		"BBH: Ride Big Boo's Merry-Go-Round",
		'HMC: Swimming Beast in the Cavern',
		'HMC: Metal-Head Mario Can Move!',
		'LLL: Boil the Big Bully',
		'SSL: In the Talons of the Big Bird',
		'DDD: Board Bowsers Sub',
		'SL: Snowmans Big Head',
		'TTM: Scale the Mountain',
		'RR: Cruiser Crossing the Rainbow'
	]
};
