import React, { useState, useEffect, useMemo, useRef } from "react";

import Icon from "@utils/Icon.tsx";
import Checkbox from "@elements/Checkbox.tsx";
import { Board, GameConfig, Counter, Player } from "./core.ts";
import { GameOver, InvalidMoveException } from "./errors.ts";
import { ConnectFourBot } from "./minimax.ts";
import "./connectfour.css";

export const ConnectFourUI: React.FC = () => {
  //game config
  const [playerFirst, setPlayerFirst] = useState(true);
  const [boardDimensions, setBoardDimensions] = useState({
    height: 6,
    width: 7,
  });

  const [board, setBoard] = useState<Board>(
    new Board(new GameConfig(boardDimensions.width, boardDimensions.height, 4)),
  );

  const ai = useMemo(() => new ConnectFourBot(Counter.O), []);
  const player = useMemo(() => new Player(Counter.X, "Human"), []);

  const [currentPlayer, setCurrentPlayer] = useState<Player>(
    playerFirst ? player : ai,
  );

  const [isGameOver, setIsGameOver] = useState(false);
  const [isAIThinking, setIsAIThinking] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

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
      <div className="w-full max-w-120 bg-neutral-opposite p-5">
        <h3 className="mb-2 text-center text-lg">Scoreboard</h3>
        <div className="grid grid-cols-3 ">
          <p className="grid grid-cols-[auto_1fr] gap-2 ml-auto">
            <Icon icon="counter" class="w-6 h-6 text-success self-center" />
            <span className="text-lg self-center">Player</span>
            <span className="col-span-2 text-center">points</span>
          </p>
          <p className="text-center text-xl pt-2">Vs</p>
          <p className="grid grid-cols-[auto_1fr] gap-2 mr-auto">
            <Icon icon="counter" class="w-6 h-6 text-highlight self-center" />
            <span className="text-lg self-center">Connect4 Bot</span>
            <span className="col-span-2 text-center">points</span>
          </p>
        </div>
      </div>

      <div className="relative connectfour-container flex gap-2 m-5 mb-10 pt-20 justify-center ">
        {isAIThinking && (
          <span className="absolute top-0 flex items-center gap-2 text-secondary">
            <Icon icon="spinner" class="h-12 w-12 animate-spin " />
            Connect4 Bot thinking...
          </span>
        )}
        <div className="absolute z-2 bg-main w-full h-4"/>
        <div
          onAnimationEnd={() => {
            if (modalRef.current) {
              window.components.modal.open("wordle-gameover", modalRef.current);
              modalRef.current = null;
            }
          }}
          className="connectfour-board flex p-5 bg-main justify-center"
        >
          {board.getCounterPlacements().map((column, col) => (
            <div key={col} className=" flex flex-col-reverse">
              <button
                onClick={() => handleColumnClick(col)}
                disabled={isAIThinking || isGameOver}
                className="absolute connectfour-buttons h-full w-10 mx-1.5 z-10 cursor-pointer disabled:cursor-auto"
              />
              {column.map((counter, row) => (
                <div
                  key={row}
                  className="relative connectfour-cells bg-neutral h-10 w-10 m-1.5 rounded-full flex items-center justify-center"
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
      <div className="flex flex-col items-center rounded-3xl overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:gap-10  w-full justify-center sm:items-start">
          {isGameOver ? (
            <button className="mx-auto sm:mx-none flex gap-2 rounded-full p-2 items-center hover:bg-neutral-opposite active:bg-neutral-opposite cursor-pointer">
              <Icon icon="reload" className="h-8 w-8" strokeWidth="40" />
              Challenge Again
            </button>
          ) : (
            <button className="mx-auto sm:mx-0 flex gap-2 rounded-full p-2 items-center hover:bg-neutral-opposite active:bg-neutral-opposite cursor-pointer">
              <Icon icon="reload" className="h-8 w-8" strokeWidth="40" />
              Restart Game
            </button>
          )}
          <button
            className={`flex relative gap-3 p-2 px-4 rounded-3xl items-center justify-center cursor-pointer hover:bg-neutral-opposite active:bg-neutral-opposite z-0 ${showSettings && "pb-3 bg-neutral-opposite rounded-b-none sm:before:content-[''] sm:before:absolute sm:before:bg-neutral-opposite sm:before:left-10 sm:before:top-0 sm:before:h-50 sm:before:w-50 sm:before:z-[-1]"}`}
            onClick={() => {
              setShowSettings(!showSettings);
            }}
          >
            <Icon icon="gear" class="h-8 w-8" />
            Game Settings
          </button>
        </div>
        {showSettings && (
          <div className="p-4 z-1 flex flex-col gap-1 sm:flex-row rounded-tl-3xl bg-neutral-opposite">
            <Checkbox
              displayName="Player goes first"
              id="connect4-turn"
              leftLabel={true}
              checked={playerFirst}
              onChange={(e) => {
                setPlayerFirst(e.target.checked);
              }}
            />
            <p>Game height and width slider</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConnectFourUI;

const CounterComponent: React.FC<{ counter: Counter }> = ({ counter }) => {
  return (
    <div className="connectfour-counter z-1 relative">
      {counter === Counter.O ? (
        <Icon icon="counter" class="w-10 h-10 text-highlight" />
      ) : (
        <Icon icon="counter" class="w-10 h-10 text-success" />
      )}
    </div>
  );
};
