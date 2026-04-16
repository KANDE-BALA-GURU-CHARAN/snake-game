import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Direction, Point } from '../types';
import { GRID_SIZE, INITIAL_SPEED, SPEED_INCREMENT, MIN_SPEED } from '../constants';
import { Trophy, RotateCcw, Play } from 'lucide-react';

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>(Direction.RIGHT);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);
  const lastDirectionRef = useRef<Direction>(Direction.RIGHT);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setFood(generateFood([{ x: 10, y: 10 }]));
    setDirection(Direction.RIGHT);
    lastDirectionRef.current = Direction.RIGHT;
    setIsGameOver(false);
    setScore(0);
    setSpeed(INITIAL_SPEED);
    setIsStarted(true);
  };

  const moveSnake = useCallback(() => {
    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = { ...head };

      switch (direction) {
        case Direction.UP: newHead.y -= 1; break;
        case Direction.DOWN: newHead.y += 1; break;
        case Direction.LEFT: newHead.x -= 1; break;
        case Direction.RIGHT: newHead.x += 1; break;
      }

      // Check collisions
      if (
        newHead.x < 0 || newHead.x >= GRID_SIZE ||
        newHead.y < 0 || newHead.y >= GRID_SIZE ||
        prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)
      ) {
        setIsGameOver(true);
        setIsStarted(false);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check food
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => {
          const newScore = s + 10;
          if (newScore > highScore) setHighScore(newScore);
          return newScore;
        });
        setFood(generateFood(newSnake));
        setSpeed(prev => Math.max(MIN_SPEED, prev - SPEED_INCREMENT));
      } else {
        newSnake.pop();
      }

      lastDirectionRef.current = direction;
      return newSnake;
    });
  }, [direction, food, generateFood, highScore]);

  useEffect(() => {
    if (isStarted && !isGameOver) {
      gameLoopRef.current = setInterval(moveSnake, speed);
    } else {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    }
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [isStarted, isGameOver, moveSnake, speed]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          if (lastDirectionRef.current !== Direction.DOWN) setDirection(Direction.UP);
          break;
        case 'ArrowDown':
          if (lastDirectionRef.current !== Direction.UP) setDirection(Direction.DOWN);
          break;
        case 'ArrowLeft':
          if (lastDirectionRef.current !== Direction.RIGHT) setDirection(Direction.LEFT);
          break;
        case 'ArrowRight':
          if (lastDirectionRef.current !== Direction.LEFT) setDirection(Direction.RIGHT);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const headerScore = document.getElementById('header-score');
    if (headerScore) {
      headerScore.textContent = score.toString().padStart(4, '0');
    }
  }, [score]);

  return (
    <div className="flex flex-col items-center gap-6 p-4">
      <div 
        className="relative bg-black/20 rounded-lg overflow-hidden border border-white/10 shadow-inner"
        style={{ 
          width: GRID_SIZE * 20, 
          height: GRID_SIZE * 20,
          display: 'grid',
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
          gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`,
        }}
      >
        {/* Grid Background */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-5"
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
            gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`,
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => (
            <div key={i} className="border-[0.5px] border-white/20" />
          ))}
        </div>

        {/* Food */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: [0.8, 1.2, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="bg-[var(--neon-pink)] rounded-full shadow-[0_0_12px_var(--neon-pink)]"
          style={{
            gridColumnStart: food.x + 1,
            gridRowStart: food.y + 1,
          }}
        />

        {/* Snake */}
        {snake.map((segment, i) => (
          <div
            key={`${segment.x}-${segment.y}-${i}`}
            className={`${
              i === 0 ? 'bg-white z-10 shadow-[0_0_15px_#ffffff]' : 'bg-[var(--neon-cyan)] shadow-[0_0_10px_var(--neon-cyan)]'
            } rounded-sm`}
            style={{
              gridColumnStart: segment.x + 1,
              gridRowStart: segment.y + 1,
            }}
          />
        ))}

        {/* Overlays */}
        <AnimatePresence>
          {!isStarted && !isGameOver && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm z-20"
            >
              <div className="absolute top-4 left-4 text-cyan-400 font-bold tracking-tighter text-xl italic opacity-50">SNAKE GAME</div>
              <button 
                onClick={resetGame}
                className="group flex flex-col items-center gap-4 p-8 rounded-full transition-all hover:scale-105"
              >
                <div className="w-20 h-20 flex items-center justify-center bg-white text-black rounded-full shadow-[0_0_30px_rgba(255,255,255,0.4)] group-hover:shadow-[0_0_50px_rgba(255,255,255,0.6)] transition-all">
                  <Play fill="black" className="ml-1" size={40} />
                </div>
                <span className="text-white font-mono tracking-[0.3em] uppercase text-sm animate-pulse">Start Game</span>
              </button>
            </motion.div>
          )}

          {isGameOver && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-md z-20"
            >
              <div className="absolute top-8 left-8 text-cyan-400 font-bold tracking-tighter text-xl italic opacity-80">SNAKE GAME</div>
              <h2 className="text-6xl font-black text-[#ff00ff] mb-2 tracking-tighter italic drop-shadow-[0_0_20px_#ff00ff]">GAME OVER</h2>
              <p className="text-white/80 font-mono mb-8 text-lg">Final Score: {score}</p>
              <button 
                onClick={resetGame}
                className="flex items-center gap-3 px-10 py-4 bg-white text-black rounded-full font-bold hover:bg-[var(--neon-cyan)] transition-all shadow-[0_0_20px_rgba(255,255,255,0.3)] active:scale-95"
              >
                <RotateCcw size={24} /> Try Again
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex gap-6 text-[var(--text-dim)] text-[10px] font-mono uppercase tracking-[0.2em]">
        <div className="flex items-center gap-2"><div className="w-2 h-2 bg-[var(--neon-cyan)] rounded-full shadow-[0_0_5px_var(--neon-cyan)]" /> Snake</div>
        <div className="flex items-center gap-2"><div className="w-2 h-2 bg-[var(--neon-pink)] rounded-full shadow-[0_0_5px_var(--neon-pink)]" /> Food</div>
        <div className="flex items-center gap-2">Use Arrows to Move</div>
      </div>
    </div>
  );
}

