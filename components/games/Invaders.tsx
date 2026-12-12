
import React, { useState, useEffect, useCallback } from 'react';
import { audio } from '../../utils/audio';

interface InvadersProps {
  onGameOver: (score: number) => void;
  onExit: () => void;
}

const WIDTH = 19;
const HEIGHT = 11;

const Invaders: React.FC<InvadersProps> = ({ onGameOver, onExit }) => {
  const [playerX, setPlayerX] = useState(9);
  const [aliens, setAliens] = useState<{ x: number, y: number, id: number }[]>([]);
  const [bullet, setBullet] = useState<{ x: number, y: number } | null>(null);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const initialAliens = [];
    let idCounter = 0;
    for (let y = 1; y <= 3; y++) {
      for (let x = 1; x < WIDTH; x += 2) {
        initialAliens.push({ x, y, id: idCounter++ });
      }
    }
    setAliens(initialAliens);
  }, []);

  const movePlayer = useCallback((dir: number) => {
    setPlayerX(prev => Math.max(0, Math.min(WIDTH - 1, prev + dir)));
    audio.playMove();
  }, []);

  const shoot = useCallback(() => {
    if (bullet) return;
    setBullet({ x: playerX, y: HEIGHT - 2 });
    audio.beep(660, 0.05, 'square');
  }, [bullet, playerX]);

  useEffect(() => {
    if (!bullet) return;
    const interval = setInterval(() => {
      setBullet(prev => {
        if (!prev) return null;
        if (prev.y <= 0) return null;
        
        const hitIdx = aliens.findIndex(a => a.x === prev.x && a.y === prev.y - 1);
        if (hitIdx !== -1) {
          setAliens(cur => {
            const next = cur.filter((_, idx) => idx !== hitIdx);
            if (next.length === 0) setTimeout(() => onGameOver(score + 50), 100);
            return next;
          });
          setScore(s => s + 50);
          audio.playScore();
          return null;
        }
        return { ...prev, y: prev.y - 1 };
      });
    }, 100);
    return () => clearInterval(interval);
  }, [bullet, aliens, score, onGameOver]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'a' || e.key === 'ArrowLeft') movePlayer(-1);
      if (e.key === 'd' || e.key === 'ArrowRight') movePlayer(1);
      if (e.key === ' ') shoot();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [movePlayer, shoot]);

  return (
    <div className="flex flex-col items-center bg-black p-4 rounded-lg neon-border-green">
      <div className="w-full flex justify-between mb-4 font-arcade text-xs text-green-400">
        <span>SCORE: {score}</span>
        <span>ALIENS: {aliens.length}</span>
      </div>
      
      <div className="font-mono border-2 border-gray-900 leading-none tracking-widest text-lg md:text-2xl select-none p-2 bg-black">
        {Array.from({ length: HEIGHT }).map((_, y) => (
          <div key={y} className="flex">
            {Array.from({ length: WIDTH }).map((_, x) => {
              if (y === HEIGHT - 1 && x === playerX) return <span key={x} className="text-green-400">^</span>;
              if (bullet && x === bullet.x && y === bullet.y) return <span key={x} className="text-white">|</span>;
              if (aliens.some(a => a.x === x && a.y === y)) return <span key={x} className="text-magenta-500">V</span>;
              return <span key={x}>&nbsp;</span>;
            })}
          </div>
        ))}
      </div>

      <div className="mt-8 flex gap-4">
        <button onClick={() => movePlayer(-1)} className="p-4 bg-gray-800 rounded border border-green-400 text-green-400">LEFT</button>
        <button onClick={shoot} className="p-4 bg-gray-800 rounded border border-magenta-400 text-magenta-400 px-10">FIRE</button>
        <button onClick={() => movePlayer(1)} className="p-4 bg-gray-800 rounded border border-green-400 text-green-400">RIGHT</button>
      </div>

      <button onClick={onExit} className="mt-6 font-arcade text-red-500 text-xs hover:underline">EXIT SESSION</button>
    </div>
  );
};

export default Invaders;
