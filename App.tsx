
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ViewMode, HighScore, GameId, TerminalLine } from './types';
import { ASCII_TITLE, ASCII_CABINET, GAMES } from './constants';
import { audio } from './utils/audio';
import { seedDummyData } from './utils/seedData';
import PacMan from './components/games/PacMan';
import Invaders from './components/games/Invaders';
import Tetris from './components/games/Tetris';

const STORAGE_KEY_SCORES = 'retro_arcade_scores';
const STORAGE_KEY_TOKENS = 'retro_arcade_tokens';

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>('terminal');
  const [tokens, setTokens] = useState(10);
  const [scores, setScores] = useState<HighScore[]>([]);
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [history, setHistory] = useState<TerminalLine[]>([
    { text: ASCII_TITLE, type: 'ascii' },
    { text: 'WELCOME TO RETRO ARCADE OS V1.0', type: 'success' },
    { text: 'TYPE "help" TO SEE AVAILABLE COMMANDS.', type: 'output' },
  ]);
  const [inputValue, setInputValue] = useState('');
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Seed dummy data and load from localStorage on first load
  useEffect(() => {
    // Seed first (only if data doesn't exist)
    seedDummyData();
    
    // Then load from localStorage (after seeding ensures fresh data)
    const savedScores = localStorage.getItem(STORAGE_KEY_SCORES);
    const savedTokens = localStorage.getItem(STORAGE_KEY_TOKENS);
    
    if (savedScores) {
      try {
        const parsedScores = JSON.parse(savedScores);
        if (Array.isArray(parsedScores) && parsedScores.length > 0) {
          setScores(parsedScores);
        }
      } catch (e) {
        console.error('Error parsing scores:', e);
      }
    }
    
    if (savedTokens) {
      const tokenValue = parseInt(savedTokens);
      if (!isNaN(tokenValue) && tokenValue >= 0) {
        setTokens(tokenValue);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_SCORES, JSON.stringify(scores));
  }, [scores]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_TOKENS, tokens.toString());
  }, [tokens]);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const addLine = (text: string, type: TerminalLine['type'] = 'output') => {
    setHistory(prev => [...prev, { text, type }]);
  };

  const processCommand = (cmd: string) => {
    const parts = cmd.toLowerCase().trim().split(' ');
    const base = parts[0];
    const arg = parts[1];

    addLine(`ARCADE_OS> ${cmd}`, 'input');

    switch (base) {
      case 'help':
        addLine('AVAILABLE COMMANDS:', 'success');
        addLine('  help             - SHOW THIS MENU');
        addLine('  gallery          - VIEW GAME ARCHIVES');
        addLine('  scores           - SHOW HIGH SCORE REGISTRY');
        addLine('  tokens           - SHOW TOKEN BALANCE');
        addLine('  tokens add <num> - ADD TOKENS');
        addLine('  launch <game>    - START GAME (COSTS 1 TOKEN)');
        addLine('  clear            - CLEAR TERMINAL SCREEN');
        addLine('  exit             - SHUTDOWN SYSTEM');
        break;

      case 'clear':
        setHistory([]);
        break;

      case 'gallery':
        addLine('--- GAME ARCHIVES ---', 'success');
        GAMES.forEach(g => {
          addLine(`${g.name.toUpperCase()} (${g.year}) - ${g.description}`);
        });
        break;

      case 'scores':
        addLine('--- HIGH SCORE REGISTRY ---', 'success');
        if (scores.length === 0) {
          addLine('NO RECORDS FOUND.', 'error');
        } else {
          const sorted = [...scores].sort((a, b) => b.score - a.score).slice(0, 10);
          addLine('RANK  PLAYER      GAME        SCORE      DATE');
          sorted.forEach((s, i) => {
            const rank = (i + 1).toString().padEnd(6);
            const player = s.playerName.padEnd(12);
            const game = s.game.padEnd(12);
            const scoreStr = s.score.toString().padEnd(11);
            addLine(`${rank}${player}${game}${scoreStr}${s.date}`);
          });
        }
        break;

      case 'tokens':
        if (arg === 'add' && parts[2]) {
          const num = parseInt(parts[2]);
          if (!isNaN(num) && num > 0) {
            setTokens(prev => prev + num);
            addLine(`SUCCESSFULLY ADDED ${num} TOKENS.`, 'success');
            audio.playScore();
          } else {
            addLine('INVALID TOKEN AMOUNT.', 'error');
          }
        } else {
          addLine(`CURRENT TOKEN BALANCE: ${tokens}`, tokens < 3 ? 'error' : 'success');
        }
        break;

      case 'launch':
        if (!arg) {
          addLine('USAGE: launch <game_id> (e.g. launch pacman)', 'error');
          addLine('VALID IDs: pacman, invaders, tetris');
        } else if (tokens < 1) {
          addLine('INSUFFICIENT TOKENS. PLEASE ADD MORE.', 'error');
        } else {
          const game = GAMES.find(g => g.id === arg);
          if (game) {
            setTokens(prev => prev - 1);
            setActiveGame(game.id as GameId);
            setView('game');
            audio.beep(880, 0.2);
          } else {
            addLine(`UNKNOWN GAME ID: ${arg}`, 'error');
            addLine('VALID IDs: pacman, invaders, tetris');
          }
        }
        break;

      case 'exit':
        if (confirm('Erase session data and shutdown?')) {
          localStorage.clear();
          setView('exit');
          setTimeout(() => window.location.reload(), 3000);
        }
        break;

      case '':
        break;

      default:
        addLine(`UNKNOWN COMMAND: ${base}`, 'error');
        addLine('TYPE "help" FOR COMMAND LIST.', 'output');
    }
  };

  const handleGameOver = (finalScore: number) => {
    audio.playGameOver();
    const name = prompt(`GAME OVER! SCORE: ${finalScore}\nENTER NAME FOR REGISTRY (MAX 10 CHARS):`) || 'PILOT';
    const newScore: HighScore = {
      id: Math.random().toString(36).substr(2, 9),
      game: activeGame!,
      playerName: name.substring(0, 10).toUpperCase(),
      score: finalScore,
      date: new Date().toLocaleDateString()
    };
    setScores(prev => [newScore, ...prev]);
    setActiveGame(null);
    setView('terminal');
    addLine(`SCORE SAVED TO REGISTRY: ${finalScore}`, 'success');
  };

  if (view === 'exit') {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4">
        <h1 className="font-arcade text-3xl neon-text-magenta mb-4 animate-pulse">SYSTEM SHUTDOWN</h1>
        <p className="text-gray-500 text-center uppercase tracking-widest font-mono">Memory purged. Goodbye.</p>
      </div>
    );
  }

  if (view === 'game' && activeGame) {
    return (
      <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-4 overflow-hidden">
        {activeGame === 'pacman' && <PacMan onGameOver={handleGameOver} onExit={() => { setView('terminal'); setActiveGame(null); }} />}
        {activeGame === 'invaders' && <Invaders onGameOver={handleGameOver} onExit={() => { setView('terminal'); setActiveGame(null); }} />}
        {activeGame === 'tetris' && <Tetris onGameOver={handleGameOver} onExit={() => { setView('terminal'); setActiveGame(null); }} />}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-green-400 font-mono flex flex-col p-4 md:p-8">
      <div className="flex-1 overflow-y-auto mb-4 border border-green-900 bg-black p-4 rounded-sm shadow-[inset_0_0_20px_rgba(0,255,65,0.1)]">
        {history.map((line, i) => (
          <div key={i} className={`whitespace-pre-wrap mb-1 leading-tight ${
            line.type === 'input' ? 'text-cyan-400 font-bold' :
            line.type === 'error' ? 'text-red-500 neon-text-magenta' :
            line.type === 'success' ? 'text-green-400 neon-text-green' :
            line.type === 'ascii' ? 'text-yellow-400 text-[6px] md:text-xs' : 'text-gray-300'
          }`}>
            {line.text}
          </div>
        ))}
        <div ref={terminalEndRef} />
      </div>

      <form 
        onSubmit={(e) => {
          e.preventDefault();
          if (inputValue.trim()) {
            processCommand(inputValue);
            setInputValue('');
          }
        }}
        className="flex items-center border border-green-400 bg-black p-2 rounded-sm"
      >
        <span className="mr-2 text-cyan-400 font-bold">ARCADE_OS{'>'}</span>
        <input
          autoFocus
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          className="flex-1 bg-transparent border-none outline-none text-white caret-green-400"
          spellCheck={false}
          autoComplete="off"
        />
      </form>
    </div>
  );
};

export default App;
