
import React from 'react';

export const ASCII_TITLE = `
  ____  _____ _____ ____   ___       _    ____   ____    _    ____  _____ 
 |  _ \\| ____|_   _|  _ \\ / _ \\     / \\  |  _ \\ / ___|  / \\  |  _ \\| ____|
 | |_) |  _|   | | | |_) | | | |   / _ \\ | |_) | |     / _ \\ | | | |  _|  
 |  _ <| |___  | | |  _ <| |_| |  / ___ \\|  _ <| |___ / ___ \\| |_| | |___ 
 |_| \\_\\_____| |_| |_| \\_\\\\___/  /_/   \\_\\_| \\_\\\\____/_/   \\_\\____/|_____|
`;

export const ASCII_CABINET = `
      .-----------------.
     / [  RETRO ARCADE  ] \\
    :---------------------:
    |  .---------------.  |
    |  |               |  |
    |  |    INSERT     |  |
    |  |     COIN      |  |
    |  |               |  |
    |  '---------------'  |
    |      _________      |
    |     | [GAME]  |     |
    |     |_________|     |
    |    _  _  _  _  _    |
    |   [ ][ ][ ][ ][ ]   |
    '---------------------'
`;

export const GAMES = [
  {
    id: 'pacman' as const,
    name: 'Pac-Man',
    year: '1980',
    description: 'Maze-chasing classic!',
    sprite: `
  .--.
 / _  \\
| (_)_ |
 \\    /
  '--'
    `,
    color: 'text-yellow-400'
  },
  {
    id: 'invaders' as const,
    name: 'Space Shooter',
    year: '1978',
    description: 'Alien shooter extraordinaire.',
    sprite: `
  _  _
 | || |
 | VV |
 '----'
    `,
    color: 'text-green-400'
  },
  {
    id: 'tetris' as const,
    name: 'Tetris',
    year: '1984',
    description: 'Block-stacking puzzle frenzy.',
    sprite: `
  [][]
  []
  []
    `,
    color: 'text-cyan-400'
  }
];
