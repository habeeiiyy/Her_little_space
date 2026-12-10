import type { ComponentType } from 'react';
import { BubblePopGame } from './BubblePopGame';
import { ColorMixerGame } from './ColorMixerGame';
import { ColorSortGame } from './ColorSortGame';
import { ConnectFourGame } from './ConnectFourGame';
import { Game2048 } from './Game2048';
import { GradientSortGame } from './GradientSortGame';
import { LightsOutGame } from './LightsOutGame';
import { MemoryMatchGame, type MiniGameProps } from './MemoryMatchGame';
import { MiniGomokuGame } from './MiniGomokuGame';
import { SimonSaysGame } from './SimonSaysGame';
import { SlidePuzzleGame } from './SlidePuzzleGame';
import { SnakeGame } from './SnakeGame';
import { SymmetryDrawGame } from './SymmetryDrawGame';
import type { GameCategory } from '../types';

export interface GameDefinition {
  id: string;
  title: string;
  category: Exclude<GameCategory, 'all'>;
  supportsTwoPlayers?: boolean;
  description: string;
  component: ComponentType<MiniGameProps>;
}

export const GAMES_CATALOG: GameDefinition[] = [
  {
    id: 'connect-four',
    title: 'Connect Four',
    category: 'two-player',
    supportsTwoPlayers: true,
    description: 'Drop discs to line up four in a row — play together or solo.',
    component: ConnectFourGame,
  },
  {
    id: 'mini-gomoku',
    title: 'Five in a Row',
    category: 'two-player',
    supportsTwoPlayers: true,
    description: 'Classic nine-by-nine board strategy for two players or solo.',
    component: MiniGomokuGame,
  },
  {
    id: 'memory-match',
    title: 'Memory Match',
    category: 'puzzle',
    description: 'Flip cozy cards and match every pair in as few moves as you can.',
    component: MemoryMatchGame,
  },
  {
    id: 'game-2048',
    title: '2048',
    category: 'puzzle',
    description: 'Slide and merge matching numbers toward the golden 2048 tile.',
    component: Game2048,
  },
  {
    id: 'gradient-sort',
    title: 'Color Gradient Sort',
    category: 'creative',
    description: 'Swap soft shades into a smooth dark-to-light rainbow order.',
    component: GradientSortGame,
  },
  {
    id: 'color-sort',
    title: 'Color Potion Sort',
    category: 'puzzle',
    description: 'Pour matching colored layers until every bottle holds one hue.',
    component: ColorSortGame,
  },
  {
    id: 'lights-out',
    title: 'Lights Out',
    category: 'puzzle',
    description: 'Dim every bulb on the grid using calm logic and minimal moves.',
    component: LightsOutGame,
  },
  {
    id: 'slide-puzzle',
    title: '8-Tile Slide Puzzle',
    category: 'puzzle',
    description: 'Arrange numbered tiles one through eight in clean order.',
    component: SlidePuzzleGame,
  },
  {
    id: 'symmetry-draw',
    title: 'Mirror Symmetry Draw',
    category: 'creative',
    description: 'Paint the mirror image of the left pixel pattern on the right.',
    component: SymmetryDrawGame,
  },
  {
    id: 'color-mixer',
    title: 'RGB Color Mixer',
    category: 'creative',
    description: 'Blend red, green, and blue sliders to match the target shade.',
    component: ColorMixerGame,
  },
  {
    id: 'simon-says',
    title: 'Simon Says',
    category: 'arcade-brain',
    description: 'Follow the glowing color sequence as each round grows longer.',
    component: SimonSaysGame,
  },
  {
    id: 'bubble-pop',
    title: 'Color Bubble Pop',
    category: 'arcade-brain',
    description: 'Pop clusters of three or more matching bubbles to clear the board.',
    component: BubblePopGame,
  },
  {
    id: 'snake',
    title: 'Classic Snake',
    category: 'arcade-brain',
    description: 'Steer around the board collecting apples without hitting walls.',
    component: SnakeGame,
  },
];

export const GAME_BY_ID: Record<string, GameDefinition> = GAMES_CATALOG.reduce(
  (acc, game) => {
    acc[game.id] = game;
    return acc;
  },
  {} as Record<string, GameDefinition>,
);
