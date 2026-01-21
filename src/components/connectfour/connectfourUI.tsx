// ConnectFourGame.tsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Board,
  GameConfig,
  TylerTheConnector,
  Position
} from './index.ts';
import './connectfour.css';
import { InvalidMoveException, TimeoutError } from "./errors";
import { Counter } from "./types";

interface GameStats {
  depth: string;
  score: string;
  time: string;
}

interface WinningCell {
  x: number;
  y: number;
}

const ConnectFourGame: React.FC = () => {
  const [board, setBoard] = useState<Board>(() => new Board(new GameConfig(7, 6, 4)));
  const [gameHistory, setGameHistory] = useState<Board[]>([]);
  const [currentPlayer, setCurrentPlayer] = useState<Counter>(Counter.X);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isAIThinking, setIsAIThinking] = useState(false);
  const [gameStats, setGameStats] = useState<GameStats>({ depth: '-', score: '-', time: '-' });
  const [winningCells, setWinningCells] = useState<WinningCell[]>([]);
  const [gameOverMessage, setGameOverMessage] = useState<{ title: string; message: string } | null>(null);

  const ai = useMemo(() => new TylerTheConnector(Counter.O), []);

  const checkWinner = useCallback((currentBoard: Board): Counter | null => {
    const placements = currentBoard.getCounterPlacements();
    
    for (let x = 0; x < currentBoard.getConfig().getWidth(); x++) {
      for (let y = 0; y < currentBoard.getConfig().getHeight(); y++) {
        const counter = placements[x][y];
        if (counter === null) continue;
        
        const directions = [[1, 0], [0, 1], [1, 1], [1, -1]];
        for (const [dx, dy] of directions) {
          let count = 0;
          const cells: WinningCell[] = [];
          
          for (let i = 0; i < 4; i++) {
            const nx = x + i * dx;
            const ny = y + i * dy;
            if (
              nx >= 0 && nx < currentBoard.getConfig().getWidth() &&
              ny >= 0 && ny < currentBoard.getConfig().getHeight() &&
              placements[nx][ny] === counter
            ) {
              count++;
              cells.push({ x: nx, y: ny });
            } else {
              break;
            }
          }
          
          if (count === 4) {
            setWinningCells(cells);
            return counter;
          }
        }
      }
    }
    
    return null;
  }, []);

  const isBoardFull = useCallback((currentBoard: Board): boolean => {
    const placements = currentBoard.getCounterPlacements();
    for (let x = 0; x < currentBoard.getConfig().getWidth(); x++) {
      if (placements[x][currentBoard.getConfig().getHeight() - 1] === null) {
        return false;
      }
    }
    return true;
  }, []);

  const makeMove = useCallback(async (col: number, counter: Counter) => {
    try {
      setGameHistory(prev => [...prev, board]);
      const newBoard = new Board(board, col, counter);
      setBoard(newBoard);
      
      const winner = checkWinner(newBoard);
      if (winner) {
        setIsGameOver(true);
        if (winner === Counter.X) {
          setGameOverMessage({ title: '🎉 You Win!', message: 'Congratulations! You beat the AI!' });
        } else {
          setGameOverMessage({ title: '🤖 AI Wins!', message: 'Better luck next time!' });
        }
      } else if (isBoardFull(newBoard)) {
        setIsGameOver(true);
        setGameOverMessage({ title: '🤝 Draw!', message: "It's a tie! Well played!" });
      } else {
        setCurrentPlayer(counter === Counter.X ? Counter.O : Counter.X);
      }
    } catch (e) {
      if (e instanceof InvalidMoveException) {
        console.error('Invalid move:', e.message);
      }
      throw e;
    }
  }, [board, checkWinner, isBoardFull]);

  const makeAIMove = useCallback(async () => {
    setIsAIThinking(true);
    
    const originalLog = console.log;
    let lastDepth = '-';
    let lastScore = '-';
    const startTime = Date.now();
    
    console.log = (...args) => {
      const msg = args.join(' ');
      if (msg.startsWith('Depth:')) {
        lastDepth = msg.split(':')[1].trim();
        setGameStats(prev => ({ ...prev, depth: lastDepth }));
      } else if (msg.startsWith('best score:')) {
        lastScore = msg.split(':')[1].trim();
        setGameStats(prev => ({ ...prev, score: lastScore }));
      }
      originalLog(...args);
    };
    
    setTimeout(() => {
      const col = ai.makeMove(board);
      const endTime = Date.now();
      const timeTaken = ((endTime - startTime) / 1000).toFixed(2);
      
      console.log = originalLog;
      setIsAIThinking(false);
      setGameStats(prev => ({ ...prev, time: `${timeTaken}s` }));
      
      makeMove(col, Counter.O);
    }, 100);
  }, [board, ai, makeMove]);

  const handleCellClick = useCallback((col: number) => {
    if (isGameOver || currentPlayer !== Counter.X || isAIThinking) return;
    
    makeMove(col, Counter.X);
  }, [isGameOver, currentPlayer, isAIThinking, makeMove]);

  const resetGame = useCallback(() => {
    const config = new GameConfig(7, 6, 4);
    setBoard(new Board(config));
    setGameHistory([]);
    setCurrentPlayer(Counter.X);
    setIsGameOver(false);
    setWinningCells([]);
    setGameOverMessage(null);
    setGameStats({ depth: '-', score: '-', time: '-' });
  }, []);

  const undoMove = useCallback(() => {
    if (gameHistory.length >= 2) {
      const newHistory = [...gameHistory];
      newHistory.pop();
      const previousBoard = newHistory.pop()!;
      setBoard(previousBoard);
      setGameHistory(newHistory);
      setCurrentPlayer(Counter.X);
      setIsGameOver(false);
      setWinningCells([]);
      setGameOverMessage(null);
    }
  }, [gameHistory]);

  useEffect(() => {
    if (currentPlayer === Counter.O && !isGameOver) {
      makeAIMove();
    }
  }, [currentPlayer, isGameOver, makeAIMove]);

  const isWinningCell = (x: number, y: number): boolean => {
    return winningCells.some(cell => cell.x === x && cell.y === y);
  };

  const isColumnPlayable = (col: number): boolean => {
    const position = new Position(col, board.getConfig().getHeight() - 1);
    return board.isWithinBoard(position) && !board.hasCounterAtPosition(position);
  };

  return (
    <div className="connect-four-container">
      <div className="game-header">
        <h1>Connect 4 AI Demo</h1>
        <p className="subtitle">Tyler The Connector vs You</p>
      </div>

      <div className="game-info">
        <div className="player-info">
          <div className="player human">
            <span className="piece red"></span>
            <span>You (Red)</span>
          </div>
          <div className="turn-indicator">
            {currentPlayer === Counter.X ? 'Your Turn' : "AI's Turn"}
          </div>
          <div className="player ai">
            <span className="piece yellow"></span>
            <span>AI (Yellow)</span>
          </div>
        </div>
        <div className="game-stats">
          <div className="stat">
            <span className="label">Depth:</span>
            <span>{gameStats.depth}</span>
          </div>
          <div className="stat">
            <span className="label">Score:</span>
            <span>{gameStats.score}</span>
          </div>
          <div className="stat">
            <span className="label">Time:</span>
            <span>{gameStats.time}</span>
          </div>
        </div>
      </div>

      <div className="board-container">
        <div className="board">
          {Array.from({ length: board.getConfig().getHeight() }, (_, y) => 
            board.getConfig().getHeight() - 1 - y
          ).map(y => (
            <React.Fragment key={y}>
              {Array.from({ length: board.getConfig().getWidth() }, (_, x) => x).map(x => {
                const counter = board.getCounterPlacements()[x][y];
                const isFilled = counter !== null;
                const isWinning = isWinningCell(x, y);
                
                return (
                  <div
                    key={`${x}-${y}`}
                    className={`cell ${isFilled ? 'filled' : ''}`}
                    onClick={() => !isFilled && isColumnPlayable(x) && handleCellClick(x)}
                  >
                    {isFilled && (
                      <div className={`disc ${counter === Counter.X ? 'red' : 'yellow'} ${isWinning ? 'winning' : ''}`} />
                    )}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="controls">
        <button onClick={resetGame} className="btn btn-primary">
          New Game
        </button>
        <button 
          onClick={undoMove} 
          className="btn btn-secondary"
          disabled={gameHistory.length < 2}
        >
          Undo Move
        </button>
      </div>

      {isAIThinking && (
        <div className="ai-thinking">
          <div className="spinner"></div>
          <span>AI is thinking...</span>
        </div>
      )}

      {gameOverMessage && (
        <div className="game-over-modal" onClick={() => setGameOverMessage(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2>{gameOverMessage.title}</h2>
            <p>{gameOverMessage.message}</p>
            <button onClick={resetGame} className="btn btn-primary">
              Play Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConnectFourGame;