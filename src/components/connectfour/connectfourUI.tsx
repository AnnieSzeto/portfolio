import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Board, GameConfig, Counter, Position, Player } from "./core.ts";
import { ConnectFourBot } from "./minimax.ts";
import { InvalidMoveException } from "./errors.ts";
import { printBoard } from "./test.ts";

const BOARD_HEIGHT = 8;
const BOARD_WIDTH = 10;

export const ConnectFourUI: React.FC = () => {
  const [board, setBoard] = useState<Board>(
    new Board(new GameConfig(BOARD_WIDTH, BOARD_HEIGHT, 4)),
  );

  const ai = useMemo(() => new ConnectFourBot(Counter.O), []);
  const player = useMemo(() => new Player(Counter.X, "Human"), []);

  const [currentPlayer, setCurrentPlayer] = useState<Player>(player);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isAIThinking, setIsAIThinking] = useState(false);

  useEffect(() => {
    printBoard(board);
    console.log(currentPlayer, board);
  }, [board]);

  useEffect(() => {
    if (
      currentPlayer instanceof ConnectFourBot &&
      !isGameOver &&
      !isAIThinking
    ) {
      setIsAIThinking(true);

      const column = ai.makeMove(board);
      const newBoard = new Board(board, column, ai.getCounter());
      setBoard(newBoard);

      if ((ai as any).isGameOver(newBoard)) {
        setIsGameOver(true);
      } else {
        setCurrentPlayer(player);
      }
      setIsAIThinking(false);
    }
  }, [currentPlayer, isGameOver, isAIThinking]);

  // Handle human column click
  const handleColumnClick = (column: number) => {
    if (isGameOver || currentPlayer instanceof ConnectFourBot || isAIThinking)
      return;

    try {
      const newBoard = new Board(board, column, player.getCounter());
      setBoard(newBoard);

      console.log("player move:", column);
      if ((ai as any).isGameOver(newBoard)) {
        setIsGameOver(true);
      } else {
        setCurrentPlayer(ai);
      }
    } catch (e) {
      if (e instanceof InvalidMoveException) {
        console.log("Invalid move:", e.message);
      }
    }
  };

  return (
    <div className="connect-four">
      <div className="columns">
        {Array.from({ length: BOARD_WIDTH }, (_, col) => (
          <button
            key={col}
            onClick={() => handleColumnClick(col)}
            disabled={isAIThinking || isGameOver}
            className="border-2 h-20 w-10"
          >
            Drop
          </button>
        ))}
      </div>

      {/* Render board */}
      <div className="board flex">
        {board.getCounterPlacements().map((column) => (
          <div className="flex flex-col-reverse">
            {column.map((counter) => (
              <div className="border h-10 w-10">
                {counter ? Counter.getStringRepresentation(counter) : ""}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ConnectFourUI;




const CounterComponent: React.FC<{counter: Counter}> = ({counter}) => {
  return <div>

  </div>
}