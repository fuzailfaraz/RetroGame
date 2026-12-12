
import React, { useState, useEffect, useCallback } from 'react';
import { audio } from '../../utils/audio';

interface TetrisProps {
  onGameOver: (score: number) => void;
  onExit: () => void;
}

const COLS = 10;
const ROWS = 15;

const Tetris: React.FC<TetrisProps> = ({ onGameOver, onExit }) => {
  const [grid, setGrid] = useState<string[][]>(Array(ROWS).fill(null).map(() => Array(COLS).fill(' ')));
  const [piece, setPiece] = useState<{ pos: { x: number, y: number }[], type: string }>({
    pos: [{ x: 4, y: 0 }, { x: 4, y: 1 }, { x: 4, y: 2 }, { x: 5, y: 2 }],
    type: 'L'
  });
  const [score, setScore] = useState(0);

  const checkCollision = useCallback((newPos: { x: number, y: number }[]) => {
    return newPos.some(p => 
      p.x < 0 || p.x >= COLS || p.y >= ROWS || (p.y >= 0 && grid[p.y][p.x] !== ' ')
    );
  }, [grid]);

  const placePiece = useCallback(() => {
    const newGrid = grid.map(row => [...row]);
    piece.pos.forEach(p => {
      if (p.y >= 0) newGrid[p.y][p.x] = '#';
    });
    
    // Line clear
    let linesCleared = 0;
    const filteredGrid = newGrid.filter(row => !row.every(cell => cell === '#'));
    linesCleared = ROWS - filteredGrid.length;
    while (filteredGrid.length < ROWS) {
      filteredGrid.unshift(Array(COLS).fill(' '));
    }
    
    if (linesCleared > 0) {
      setScore(s => s + linesCleared * 100);
      audio.playScore();
    }
    
    setGrid(filteredGrid);
    
    // Spawn new (always L for simplicity as requested)
    const newPiece = { pos: [{ x: 4, y: 0 }, { x: 4, y: 1 }, { x: 4, y: 2 }, { x: 5, y: 2 }], type: 'L' };
    if (checkCollision(newPiece.pos)) {
      onGameOver(score);
    } else {
      setPiece(newPiece);
    }
  }, [grid, piece, score, checkCollision, onGameOver]);

  const move = useCallback((dx: number, dy: number) => {
    const newPos = piece.pos.map(p => ({ x: p.x + dx, y: p.y + dy }));
    if (!checkCollision(newPos)) {
      setPiece(prev => ({ ...prev, pos: newPos }));
      if (dy > 0) setScore(s => s + 1);
      audio.playMove();
      return true;
    } else if (dy > 0) {
      placePiece();
      return false;
    }
    return false;
  }, [piece, checkCollision, placePiece]);

  const rotate = useCallback(() => {
    // Basic L-rotation 90deg around piece.pos[1]
    const center = piece.pos[1];
    const newPos = piece.pos.map(p => {
      const rx = p.x - center.x;
      const ry = p.y - center.y;
      return { x: center.x - ry, y: center.y + rx };
    });
    if (!checkCollision(newPos)) {
      setPiece(prev => ({ ...prev, pos: newPos }));
      audio.playMove();
    }
  }, [piece, checkCollision]);

  useEffect(() => {
    const interval = setInterval(() => {
      move(0, 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [move]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === 'a' || e.key === 'ArrowLeft') move(-1, 0);
      if (key === 'd' || e.key === 'ArrowRight') move(1, 0);
      if (key === 's' || e.key === 'ArrowDown') move(0, 1);
      if (key === 'r') rotate();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [move, rotate]);

  return (
    <div className="flex flex-col items-center bg-black p-4 rounded-lg neon-border-cyan">
      <div className="w-full flex justify-between mb-4 font-arcade text-xs text-cyan-400">
        <span>SCORE: {score}</span>
        <span>TYPE: L-PIECE</span>
      </div>
      
      <div className="font-mono border-2 border-gray-800 leading-none tracking-widest text-lg md:text-2xl select-none p-2 bg-black grid grid-cols-10 gap-1 w-fit">
        {grid.map((row, y) => row.map((cell, x) => {
          const isPiece = piece.pos.some(p => p.x === x && p.y === y);
          return (
            <div key={`${x}-${y}`} className={`w-4 h-4 md:w-6 md:h-6 border border-gray-900 ${isPiece ? 'bg-cyan-400' : cell === '#' ? 'bg-gray-600' : 'bg-black'}`} />
          );
        }))}
      </div>

      <div className="mt-8 grid grid-cols-3 gap-2">
        <button onClick={rotate} className="p-4 bg-gray-800 rounded border border-cyan-400 text-cyan-400">ROTATE</button>
        <button onClick={() => move(0, 1)} className="p-4 bg-gray-800 rounded border border-cyan-400 text-cyan-400">DROP</button>
        <button onClick={() => move(-1, 0)} className="p-4 bg-gray-800 rounded border border-cyan-400 text-cyan-400">LEFT</button>
        <button onClick={() => move(1, 0)} className="p-4 bg-gray-800 rounded border border-cyan-400 text-cyan-400">RIGHT</button>
      </div>

      <button onClick={onExit} className="mt-6 font-arcade text-red-500 text-xs hover:underline">EXIT SESSION</button>
    </div>
  );
};

export default Tetris;
