import React, { useState, useEffect, useMemo, useRef } from "react";

import Icon from "@utils/Icon.tsx";
import { Board, GameConfig, Counter, Player } from "./core.ts";
import { ConnectFourBot } from "./minimax.ts";
import { GameOver, InvalidMoveException } from "./errors.ts";
import "./connectfour.css";

const BOARD_HEIGHT = 6;
const BOARD_WIDTH = 7;

export const ConnectFourUI: React.FC = () => {
  const [board, setBoard] = useState<Board>(
    new Board(new GameConfig(BOARD_WIDTH, BOARD_HEIGHT, 4)),
  );

  const ai = useMemo(() => new ConnectFourBot(Counter.O), []);
  const player = useMemo(() => new Player(Counter.X, "Human"), []);

  const [currentPlayer, setCurrentPlayer] = useState<Player>(player);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isAIThinking, setIsAIThinking] = useState(false);

  const workerRef = useRef<Worker | null>(null);
  const boardRef = useRef<Board>(board);
  const modalRef = useRef<{ type: GameOver; message: string } | null>(null);

  useEffect(() => {
    boardRef.current = board;
  }, [board]);

  useEffect(() => {
    workerRef.current = new Worker(new URL("./worker.ts", import.meta.url), {
      type: "module",
    });

    workerRef.current.onmessage = (e: MessageEvent) => {
      const { column } = e.data;
      const newBoard = new Board(boardRef.current, column, ai.getCounter());
      setBoard(newBoard);

      if ((ai as any).isGameOver(newBoard)) {
        setIsGameOver(true); //ai won
        modalRef.current = {
          type: GameOver.LOSE,
          message: "You've Lost! :(",
        };
      } else {
        setCurrentPlayer(player);
      }
      setIsAIThinking(false);
    };

    return () => {
      workerRef.current?.terminate();
    };
  }, [board]);

  useEffect(() => {
    if (
      currentPlayer instanceof ConnectFourBot &&
      !isGameOver &&
      !isAIThinking
    ) {
      setIsAIThinking(true);
      const boardData = {
        config: {
          width: board.getConfig().getWidth(),
          height: board.getConfig().getHeight(),
          numInARow: board.getConfig().getNumInARow(),
        },
        counterPlacements: board.getCounterPlacements(),
      };

      workerRef.current?.postMessage({
        boardData: boardData,
        counter: Counter.O,
      });
    }
  }, [currentPlayer, isGameOver, isAIThinking]);

  const handleColumnClick = (column: number) => {
    if (isGameOver || currentPlayer instanceof ConnectFourBot || isAIThinking)
      return;

    try {
      const newBoard = new Board(board, column, player.getCounter());
      setBoard(newBoard);

      console.log("player move:", column);
      if ((ai as any).isGameOver(newBoard)) {
        setIsGameOver(true); //player won
        modalRef.current = {
          type: GameOver.WIN,
          message: "You've Won! :D",
        };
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
    <div className="connect-four w-full p-10 py-20 flex flex-col gap-2 sm:gap-4 items-center bg-neutral shadow-shadow rounded-t-md">
      <h2 className="text-4xl font-bold">
        <span>Connect 4 :)</span>
      </h2>
      <p>
        todo: ai loading notif, scoreboard record? \n (player:, bot:) with the
        counter colour key;
      </p>
      <p> restart game after gameover, surrender option to restart midgame</p>
      <p>toggle settings to change board size and bot playing first?</p>
      <p>do mobile styling; gen styling rly</p>
      <div className="relative connectfour-container flex gap-2 pt-20 justify-center ">
        <div
          onAnimationEnd={() => {
            if (modalRef.current) {
              window.components.modal.open("wordle-gameover", modalRef.current);
              modalRef.current = null;
            }
          }}
          className="connectfour-board flex p-5 bg-neutral justify-center"
        >
          {board.getCounterPlacements().map((column, col) => (
            <div key={col} className=" flex flex-col-reverse">
              <button
                onClick={() => handleColumnClick(col)}
                disabled={isAIThinking || isGameOver}
                className="absolute connectfour-buttons h-full w-10 mx-1.5 z-10"
              />
              {column.map((counter, row) => (
                <div
                  key={row}
                  className="relative connectfour-cells h-10 w-10 m-1.5 rounded-full flex items-center justify-center"
                >
                  {counter && <CounterComponent counter={counter} />}
                  <div className="hole"></div>
                  <div className="hole-edges"></div>
                  <div className="hole-corners"></div>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="connectfour-shadow"></div>
      </div>
    </div>
  );
};

export default ConnectFourUI;

const CounterComponent: React.FC<{ counter: Counter }> = ({ counter }) => {
  return (
    <div className="connectfour-counter">
      {counter === Counter.O ? (
        <Icon icon="counter" class="w-10 h-10 text-highlight" />
      ) : (
        <Icon icon="counter" class="w-10 h-10 text-success" />
      )}
    </div>
  );
};
