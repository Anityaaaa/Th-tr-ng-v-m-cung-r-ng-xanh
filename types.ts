
export interface Position {
  x: number;
  y: number;
}

export enum ItemType {
  Key = 'key',
  Hammer = 'hammer',
  Shovel = 'shovel',
  Diamond = 'diamond',
  Carrot = 'carrot',
}

export interface GameItem extends Position {
  id: string;
  type: ItemType;
}

export interface Enemy extends Position {
  id: string;
}

export interface Door extends Position {
  id: string;
  isOpen: boolean;
}

export type Inventory = {
  [key in ItemType]: number;
};

export enum TileType {
  Path,      // 0
  Wall,      // 1
  Door,      // 2
  DirtMound, // 3
  Goal,      // 4
}

export type GameState = 'menu' | 'playing' | 'paused' | 'won' | 'lost';

export interface Score {
    playerName: string;
    score: number;
    time: number;
    date: string;
}
