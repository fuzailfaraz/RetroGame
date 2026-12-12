
export type GameId = 'pacman' | 'invaders' | 'tetris';

export interface HighScore {
  id: string;
  game: string;
  playerName: string;
  score: number;
  date: string;
}

export type ViewMode = 'terminal' | 'game' | 'exit';

export interface TerminalLine {
  text: string;
  type: 'input' | 'output' | 'error' | 'success' | 'ascii';
}
