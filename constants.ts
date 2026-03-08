import { TileType, type GameItem, type Enemy, type Door, ItemType, type Position } from './types';

export const TILE_SIZE = 48; // in pixels

export const MAZE_LAYOUT: TileType[][] = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 1, 3, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 3, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1],
    [1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1],
    [1, 0, 1, 0, 0, 0, 0, 0, 0, 2, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 3, 0, 1, 0, 0, 0, 1, 0, 0, 3, 1],
    [1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 0, 1, 2, 1, 1, 1, 0, 1, 0, 1, 1, 1, 2, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 2, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 3, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 3, 0, 0, 0, 1, 0, 1],
    [1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1],
    [1, 0, 0, 3, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 3, 1, 0, 0, 0, 1],
    [1, 1, 1, 1, 0, 1, 1, 1, 1, 2, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1],
    [1, 3, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0, 3, 0, 1, 0, 1, 3, 0, 1],
    [1, 1, 1, 1, 1, 0, 1, 1, 1, 2, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1],
    [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 2, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 2, 1, 1, 1, 1, 0, 1],
    [1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 3, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 4, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
].map(row => row.map(cell => cell as TileType));

export const INITIAL_PLAYER_POS: Position = { x: 1, y: 1 };

export const INITIAL_ITEMS: GameItem[] = [
  // Keys (8)
  { id: 'k1', type: ItemType.Key, x: 17, y: 8 },
  { id: 'k2', type: ItemType.Key, x: 1, y: 8 },
  { id: 'k3', type: ItemType.Key, x: 32, y: 12 },
  { id: 'k4', type: ItemType.Key, x: 28, y: 2 },
  { id: 'k5', type: ItemType.Key, x: 2, y: 3 },
  { id: 'k6', type: ItemType.Key, x: 23, y: 15 },
  { id: 'k7', type: ItemType.Key, x: 34, y: 5 },
  { id: 'k8', type: ItemType.Key, x: 10, y: 13 },
  
  // Shovels (5)
  { id: 's1', type: ItemType.Shovel, x: 4, y: 4 },
  { id: 's2', type: ItemType.Shovel, x: 15, y: 15 },
  { id: 's3', type: ItemType.Shovel, x: 24, y: 1 },
  { id: 's4', type: ItemType.Shovel, x: 33, y: 14 },
  { id: 's5', type: ItemType.Shovel, x: 19, y: 13 },
  
  // Diamonds (10)
  { id: 'd1', type: ItemType.Diamond, x: 9, y: 2 },
  { id: 'd2', type: ItemType.Diamond, x: 8, y: 18 }, // Moved from (9, 18)
  { id: 'd3', type: ItemType.Diamond, x: 1, y: 12 },
  { id: 'd4', type: ItemType.Diamond, x: 22, y: 2 },
  { id: 'd5', type: ItemType.Diamond, x: 34, y: 1 },
  { id: 'd6', type: ItemType.Diamond, x: 18, y: 17 },
  { id: 'd7', type: ItemType.Diamond, x: 26, y: 13 },
  { id: 'd8', type: ItemType.Diamond, x: 32, y: 8 },
  { id: 'd9', type: ItemType.Diamond, x: 20, y: 9 },
  { id: 'd10', type: ItemType.Diamond, x: 7, y: 17 }, // Moved from (7, 16)

  // Hammers (20)
  { id: 'h1', type: ItemType.Hammer, x: 1, y: 6 },
  { id: 'h2', type: ItemType.Hammer, x: 6, y: 1 },
  { id: 'h3', type: ItemType.Hammer, x: 18, y: 16 },
  { id: 'h4', type: ItemType.Hammer, x: 12, y: 12 },
  { id: 'h5', type: ItemType.Hammer, x: 20, y: 1 },
  { id: 'h6', type: ItemType.Hammer, x: 25, y: 5 },
  { id: 'h7', type: ItemType.Hammer, x: 30, y: 7 },
  { id: 'h8', type: ItemType.Hammer, x: 34, y: 10 },
  { id: 'h9', type: ItemType.Hammer, x: 2, y: 14 },
  { id: 'h10', type: ItemType.Hammer, x: 8, y: 11 },
  { id: 'h11', type: ItemType.Hammer, x: 14, y: 2 },
  { id: 'h12', type: ItemType.Hammer, x: 19, y: 6 },
  { id: 'h13', type: ItemType.Hammer, x: 23, y: 10 },
  { id: 'h14', type: ItemType.Hammer, x: 28, y: 15 },
  { id: 'h15', type: ItemType.Hammer, x: 33, y: 3 },
  { id: 'h16', type: ItemType.Hammer, x: 5, y: 17 }, // Moved from (5, 18)
  { id: 'h17', type: ItemType.Hammer, x: 11, y: 17 }, // Moved from (11, 16)
  { id: 'h18', type: ItemType.Hammer, x: 18, y: 13 }, // Moved from (17, 13)
  { id: 'h19', type: ItemType.Hammer, x: 26, y: 17 },
  { id: 'h20', type: ItemType.Hammer, x: 31, y: 17 }, // Moved from (31, 18)
];

export const INITIAL_ENEMIES: Enemy[] = [
    { id: 'f1', x: 8, y: 5 },
    { id: 'f2', x: 3, y: 7 },
    { id: 'f3', x: 16, y: 11 },
    { id: 'f4', x: 16, y: 3 },
    { id: 'f5', x: 5, y: 13 },
    { id: 'f6', x: 21, y: 5 },
    { id: 'f7', x: 27, y: 7 },
    { id: 'f8', x: 33, y: 7 },
    { id: 'f9', x: 19, y: 11 },
    { id: 'f10', x: 25, y: 13 },
    { id: 'f11', x: 31, y: 15 },
    { id: 'f12', x: 12, y: 1 },
    { id: 'f13', x: 18, y: 3 },
    { id: 'f14', x: 24, y: 7 },
    { id: 'f15', x: 30, y: 11 },
    { id: 'f16', x: 4, y: 17 },
    { id: 'f17', x: 13, y: 15 },
    { id: 'f18', x: 20, y: 17 },
    { id: 'f19', x: 28, y: 17 },
    { id: 'f20', x: 33, y: 1 },
];

export const INITIAL_DOORS: Door[] = [
    { id: 'door1', x: 9, y: 3, isOpen: false },
    { id: 'door2', x: 3, y: 6, isOpen: false },
    { id: 'door3', x: 9, y: 10, isOpen: false },
    { id: 'door4', x: 9, y: 14, isOpen: false },
    { id: 'door5', x: 20, y: 4, isOpen: false },
    { id: 'door6', x: 30, y: 4, isOpen: false },
    { id: 'door7', x: 14, y: 16, isOpen: false },
    { id: 'door8', x: 29, y: 16, isOpen: false },
];

export const DOOR_PAIRS: { [key: string]: string } = {
  'door1': 'door5', 'door5': 'door1',
  'door2': 'door6', 'door6': 'door2',
  'door3': 'door7', 'door7': 'door3',
  'door4': 'door8', 'door8': 'door4',
};

export const TILE_EMOJI_MAP: { [key in TileType]?: string } = {
  [TileType.Wall]: '🌳',
  [TileType.Door]: '🚪',
  [TileType.DirtMound]: '🕳️',
  [TileType.Goal]: '🏁',
};

export const ITEM_EMOJI_MAP: { [key in ItemType]: string } = {
  [ItemType.Key]: '🔑',
  [ItemType.Hammer]: '🔨',
  [ItemType.Shovel]: '⛏️',
  [ItemType.Diamond]: '💎',
  [ItemType.Carrot]: '🥕',
};

export const INVENTORY_ITEMS = [
    ItemType.Carrot,
    ItemType.Hammer,
    ItemType.Diamond,
    ItemType.Key,
    ItemType.Shovel
];