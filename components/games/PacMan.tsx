
import React, { useState, useEffect, useCallback } from 'react';
import { audio } from '../../utils/audio';

interface PacManProps {
  onGameOver: (score: number) => void;
  onExit: () => void;
}

const MAZE = [
  "###################",
  "#........#........#",
  "#.##.###.#.###.##.#",
  "#.................#",
  "#.##.#.#####.#.##.#",
  "#....#...#...#....#",
  "####.###.#.###.####",
  "#.................#",
  "#.######.#.######.#",
  "#.................#",
  "###################",
];

const PacMan: React.FC<PacManProps> = ({ onGameOver, onExit }) => {
  const [player, setPlayer] = useState({ x: 1, y: 1 });
  const [dots, setDots] = useState<Set<string>>(new Set());
  const [score, setScore] = useState(0);

  useEffect(() => {
    const initialDots = new Set<string>();
    MAZE.forEach((row, y) => {
      [...row].forEach((char, x) => {
        if (char === '.') initialDots.add(`${x},${y}`);
      });
    });
    setDots(initialDots);
  }, []);

  const move = useCallback((dx: number, dy: number) => {
    setPlayer(prev => {
      const nx = prev.x + dx;
      const ny = prev.y + dy;
      
      if (MAZE[ny] && MAZE[ny][nx] !== '#') {
        const key = `${nx},${ny}`;
        if (dots.has(key)) {
          const newDots = new Set(dots);
          newDots.delete(key);
          setDots(newDots);
          setScore(s => s + 10);
          audio.playScore();
          if (newDots.size === 0) {
            setTimeout(() => onGameOver(score + 10), 500);
          }
        } else {
          audio.playMove();
        }
        return { x: nx, y: ny };
      }
      return prev;
    });
  }, [dots, onGameOver, score]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      switch (e.key.toLowerCase()) {
        case 'w': move(0, -1); break;
        case 's': move(0, 1); break;
        case 'a': move(-1, 0); break;
        case 'd': move(1, 0); break;
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [move]);

  return (
    <div className="flex flex-col items-center bg-black p-4 rounded-lg neon-border-yellow">
      <div className="w-full flex justify-between mb-4 font-arcade text-xs text-yellow-400">
        <span>SCORE: {score}</span>
        <span>DOTS: {dots.size}</span>
      </div>
      
      <div className="font-mono leading-none tracking-widest text-lg md:text-2xl select-none">
        {MAZE.map((row, y) => (
          <div key={y}>
            {[...row].map((char, x) => {
              if (x === player.x && y === player.y) return <span key={x} className="text-yellow-400 font-bold">@</span>;
              if (dots.has(`${x},${y}`)) return <span key={x} className="text-white">.</span>;
              if (char === '#') return <span key={x} className="text-blue-800">#</span>;
              return <span key={x}> </span>;
            })}
          </div>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-3 gap-2">
        <div />
        <button onClick={() => move(0, -1)} className="p-4 bg-gray-800 rounded border border-yellow-400 text-yellow-400">↑</button>
        <div />
        <button onClick={() => move(-1, 0)} className="p-4 bg-gray-800 rounded border border-yellow-400 text-yellow-400">←</button>
        <button onClick={() => move(0, 1)} className="p-4 bg-gray-800 rounded border border-yellow-400 text-yellow-400">↓</button>
        <button onClick={() => move(1, 0)} className="p-4 bg-gray-800 rounded border border-yellow-400 text-yellow-400">→</button>
      </div>

      <button onClick={onExit} className="mt-6 font-arcade text-red-500 text-xs hover:underline">EXIT SESSION</button>
    </div>
  );
};

export default PacMan;
