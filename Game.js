import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Play, Pause, RotateCcw, Trophy, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_FOOD = { x: 15, y: 15 };
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 150;

export default function Game() {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState(INITIAL_FOOD);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [isGameRunning, setIsGameRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    return parseInt(localStorage.getItem('snakeHighScore') || '0');
  });
  
  const gameLoopRef = useRef();
  const directionRef = useRef(direction);

  // Update direction ref when direction changes
  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  const generateFood = useCallback(() => {
    let newFood;
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
    } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    return newFood;
  }, [snake]);

  const resetGame = useCallback(() => {
    setSnake(INITIAL_SNAKE);
    setFood(INITIAL_FOOD);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setIsGameRunning(false);
    setGameOver(false);
    setScore(0);
  }, []);

  const startGame = useCallback(() => {
    if (gameOver) {
      resetGame();
    }
    setIsGameRunning(true);
  }, [gameOver, resetGame]);

  const pauseGame = useCallback(() => {
    setIsGameRunning(false);
  }, []);

  const gameLoop = useCallback(() => {
    setSnake(currentSnake => {
      if (currentSnake.length === 0) return currentSnake;

      const head = currentSnake[0];
      const newHead = {
        x: head.x + directionRef.current.x,
        y: head.y + directionRef.current.y
      };

      // Check wall collision
      if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
        setGameOver(true);
        setIsGameRunning(false);
        return currentSnake;
      }

      // Check self collision
      if (currentSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setGameOver(true);
        setIsGameRunning(false);
        return currentSnake;
      }

      const newSnake = [newHead, ...currentSnake];

      // Check food collision
      setFood(currentFood => {
        if (newHead.x === currentFood.x && newHead.y === currentFood.y) {
          setScore(prevScore => {
            const newScore = prevScore + 10;
            if (newScore > highScore) {
              setHighScore(newScore);
              localStorage.setItem('snakeHighScore', newScore.toString());
            }
            return newScore;
          });
          
          // Generate new food
          let newFood;
          do {
            newFood = {
              x: Math.floor(Math.random() * GRID_SIZE),
              y: Math.floor(Math.random() * GRID_SIZE)
            };
          } while (newSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
          
          return newFood;
        }
        return currentFood;
      });

      // Remove tail if no food eaten
      if (newHead.x === food.x && newHead.y === food.y) {
        return newSnake;
      } else {
        return newSnake.slice(0, -1);
      }
    });
  }, [food, highScore]);

  // Game loop effect
  useEffect(() => {
    if (isGameRunning && !gameOver) {
      gameLoopRef.current = setInterval(gameLoop, GAME_SPEED);
    } else {
      clearInterval(gameLoopRef.current);
    }

    return () => clearInterval(gameLoopRef.current);
  }, [isGameRunning, gameOver, gameLoop]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (!isGameRunning) return;

      const { x, y } = directionRef.current;
      
      switch (e.key) {
        case 'ArrowUp':
          if (y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
          if (y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
          if (x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
          if (x !== -1) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isGameRunning]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 flex items-center justify-center">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-5xl font-bold text-white mb-2 tracking-tight">
            Snake<span className="text-emerald-400">Game</span>
          </h1>
          <p className="text-slate-300 text-lg">Classic arcade gaming, reimagined</p>
        </motion.div>

        {/* Stats Bar */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center gap-6 mb-8"
        >
          <Card className="bg-slate-800/50 border-slate-700 backdrop-blur-sm px-6 py-3">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-emerald-400" />
              <div>
                <p className="text-slate-300 text-sm">Score</p>
                <p className="text-white text-2xl font-bold">{score}</p>
              </div>
            </div>
          </Card>
          
          <Card className="bg-slate-800/50 border-slate-700 backdrop-blur-sm px-6 py-3">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              <div>
                <p className="text-slate-300 text-sm">High Score</p>
                <p className="text-white text-2xl font-bold">{highScore}</p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Game Board */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative mx-auto mb-8"
          style={{ width: 'min(600px, 90vw)', height: 'min(600px, 90vw)' }}
        >
          <Card className="w-full h-full bg-slate-800/30 border-slate-600 backdrop-blur-sm p-4 relative overflow-hidden">
            {/* Grid Background */}
            <div 
              className="absolute inset-4 grid gap-px bg-slate-700/20 rounded-lg overflow-hidden"
              style={{ 
                gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
                gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`
              }}
            >
              {/* Grid Cells */}
              {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, index) => (
                <div key={index} className="bg-slate-900/40" />
              ))}
            </div>

            {/* Snake */}
            <div className="absolute inset-4">
              <div className="relative w-full h-full">
                {snake.map((segment, index) => (
                  <motion.div
                    key={index}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className={`absolute rounded-sm ${
                      index === 0 
                        ? 'bg-gradient-to-br from-emerald-400 to-emerald-500 shadow-lg shadow-emerald-500/25' 
                        : 'bg-gradient-to-br from-emerald-500 to-emerald-600'
                    }`}
                    style={{
                      left: `${(segment.x / GRID_SIZE) * 100}%`,
                      top: `${(segment.y / GRID_SIZE) * 100}%`,
                      width: `${100 / GRID_SIZE}%`,
                      height: `${100 / GRID_SIZE}%`,
                      zIndex: index === 0 ? 20 : 10
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Food */}
            <div className="absolute inset-4">
              <motion.div
                key={`${food.x}-${food.y}`}
                initial={{ scale: 0, rotate: 0 }}
                animate={{ scale: 1, rotate: 360 }}
                transition={{ type: "spring", stiffness: 200 }}
                className="absolute bg-gradient-to-br from-rose-400 to-rose-500 rounded-full shadow-lg shadow-rose-500/30"
                style={{
                  left: `${(food.x / GRID_SIZE) * 100}%`,
                  top: `${(food.y / GRID_SIZE) * 100}%`,
                  width: `${100 / GRID_SIZE}%`,
                  height: `${100 / GRID_SIZE}%`,
                  zIndex: 15
                }}
              />
            </div>

            {/* Game Over Overlay */}
            <AnimatePresence>
              {gameOver && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center rounded-lg"
                >
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-center"
                  >
                    <h2 className="text-4xl font-bold text-white mb-4">Game Over!</h2>
                    <p className="text-slate-300 text-xl mb-2">Final Score: {score}</p>
                    {score === highScore && score > 0 && (
                      <Badge className="bg-amber-500/20 text-amber-400 border-amber-400/30 mb-6">
                        🎉 New High Score!
                      </Badge>
                    )}
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        </motion.div>

        {/* Controls */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center gap-4 mb-8"
        >
          {!isGameRunning ? (
            <Button 
              onClick={startGame}
              size="lg"
              className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white px-8 py-3 text-lg font-semibold shadow-lg"
            >
              <Play className="w-5 h-5 mr-2" />
              {gameOver ? 'Play Again' : 'Start Game'}
            </Button>
          ) : (
            <Button 
              onClick={pauseGame}
              size="lg"
              variant="outline"
              className="border-slate-600 text-slate-300 hover:bg-slate-800 px-8 py-3 text-lg"
            >
              <Pause className="w-5 h-5 mr-2" />
              Pause
            </Button>
          )}
          
          <Button 
            onClick={resetGame}
            size="lg"
            variant="outline"
            className="border-slate-600 text-slate-300 hover:bg-slate-800 px-8 py-3 text-lg"
          >
            <RotateCcw className="w-5 h-5 mr-2" />
            Reset
          </Button>
        </motion.div>

        {/* Instructions */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center"
        >
          <p className="text-slate-400 mb-2">Use arrow keys to control the snake</p>
          <p className="text-slate-500 text-sm">Eat the red food to grow and increase your score</p>
        </motion.div>
      </div>
    </div>
  );
}
