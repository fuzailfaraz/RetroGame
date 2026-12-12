import { HighScore } from '../types';

const STORAGE_KEY_SCORES = 'retro_arcade_scores';
const STORAGE_KEY_TOKENS = 'retro_arcade_tokens';

export const seedDummyData = () => {
  // Check if data already exists
  const existingScores = localStorage.getItem(STORAGE_KEY_SCORES);
  const existingTokens = localStorage.getItem(STORAGE_KEY_TOKENS);

  // Only seed if data doesn't exist or is empty
  let shouldSeed = false;
  if (!existingScores) {
    shouldSeed = true;
  } else {
    try {
      const parsed = JSON.parse(existingScores);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        shouldSeed = true;
      }
    } catch (e) {
      // If parsing fails, seed new data
      shouldSeed = true;
    }
  }

  if (shouldSeed) {
    const dummyScores: HighScore[] = [
      {
        id: 'seed001',
        game: 'pacman',
        playerName: 'ARCADE',
        score: 12500,
        date: '12/15/2024'
      },
      {
        id: 'seed002',
        game: 'pacman',
        playerName: 'CHAMP',
        score: 9800,
        date: '12/14/2024'
      },
      {
        id: 'seed003',
        game: 'pacman',
        playerName: 'PRO',
        score: 8750,
        date: '12/13/2024'
      },
      {
        id: 'seed004',
        game: 'invaders',
        playerName: 'ACE',
        score: 15600,
        date: '12/16/2024'
      },
      {
        id: 'seed005',
        game: 'invaders',
        playerName: 'HERO',
        score: 13200,
        date: '12/15/2024'
      },
      {
        id: 'seed006',
        game: 'invaders',
        playerName: 'STAR',
        score: 11000,
        date: '12/14/2024'
      },
      {
        id: 'seed007',
        game: 'invaders',
        playerName: 'NOVA',
        score: 9800,
        date: '12/13/2024'
      },
      {
        id: 'seed008',
        game: 'tetris',
        playerName: 'MASTER',
        score: 45800,
        date: '12/17/2024'
      },
      {
        id: 'seed009',
        game: 'tetris',
        playerName: 'EXPERT',
        score: 38200,
        date: '12/16/2024'
      },
      {
        id: 'seed010',
        game: 'tetris',
        playerName: 'LEGEND',
        score: 31900,
        date: '12/15/2024'
      },
      {
        id: 'seed011',
        game: 'tetris',
        playerName: 'WIZARD',
        score: 28750,
        date: '12/14/2024'
      },
      {
        id: 'seed012',
        game: 'pacman',
        playerName: 'GHOST',
        score: 7200,
        date: '12/12/2024'
      },
      {
        id: 'seed013',
        game: 'invaders',
        playerName: 'BLAST',
        score: 8900,
        date: '12/12/2024'
      },
      {
        id: 'seed014',
        game: 'tetris',
        playerName: 'BLOCK',
        score: 24500,
        date: '12/13/2024'
      },
      {
        id: 'seed015',
        game: 'pacman',
        playerName: 'MAZE',
        score: 6500,
        date: '12/11/2024'
      }
    ];
    localStorage.setItem(STORAGE_KEY_SCORES, JSON.stringify(dummyScores));
  }

  // Set initial tokens if not set
  if (!existingTokens) {
    localStorage.setItem(STORAGE_KEY_TOKENS, '25');
  }
};

