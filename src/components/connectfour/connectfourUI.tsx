import React, { useState, useEffect, useMemo, useRef } from "react";
import { useStore } from "@nanostores/react";

import { useI18n } from "src/hooks/usei18n.ts";
import { score } from "@stores/connectfour.ts";
import Icon from "@utils/Icon.tsx";
import Checkbox from "@elements/Checkbox.tsx";

import { Board, GameConfig, Counter, Player } from "./core.ts";
import { GameOver, InvalidMoveException } from "./errors.ts";
import { ConnectFourBot } from "./minimax.ts";
import "./connectfour.css";

interface ConnectFourUIProps {
  i18n: (callback: () => string, ...params: any[]) => string;
  lang: any;
}

export const ConnectFourUI: React.FC<ConnectFourUIProps> = ({
  i18n: serverI18n,
  lang: serverLang,
}) => {
  const { i18n, lang } = useI18n(serverI18n, serverLang);
  const connect4score = useStore(score);

  //game config
  const [playerFirst, setPlayerFirst] = useState(true);
  const [boardDimensions, setBoardDimensions] = useState({
    height: 6,
    width: 7,
  });

  //set up game
  const bot = useMemo(() => new ConnectFourBot(Counter.O), []);
  const player = useMemo(() => new Player(Counter.X, "Human"), []);

  const [board, setBoard] = useState<Board>(
    new Board(new GameConfig(boardDimensions.width, boardDimensions.height, 4)),
  );
  const [currentPlayer, setCurrentPlayer] = useState<Player>(
    playerFirst ? player : bot,
  );

  //game states
  const [isGameOver, setIsGameOver] = useState(false);
  const [isAIThinking, setIsAIThinking] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  //bot worker for multithread
  const workerRef = useRef<Worker | null>(null);
  const boardRef = useRef<Board>(board);
  const modalRef = useRef<{ type: GameOver; message: string } | null>(null);

  const scorePlayers = (winner: "player" | "bot") => {
    score.setKey(winner, (Number(connect4score[winner]) + 1).toString());
  };
  const showConfirm = (message: string): Promise<boolean> => {
    return new Promise((resolve) => {
      window.components.modal.open("confirm", {
        message,
        onConfirm: () => {
          window.components.modal.close();
          resolve(true);
        },
        onCancel: () => {
          window.components.modal.close();
          resolve(false);
        },
      });
    });
  };

  const restartGame = async (surrender?: boolean) => {
    if (surrender) {
      const confirmed = await showConfirm(
        i18n(()=> lang.components.connectfour.restart.confirmation)
      );
      if (!confirmed) return;
      else {
        scorePlayers("bot");
      }
    }
    setBoard(
      new Board(
        new GameConfig(boardDimensions.width, boardDimensions.height, 4),
      ),
    );
    setCurrentPlayer(playerFirst ? player : bot);
    setIsGameOver(false);
    setErrorMessage("");
  };

  const handleColumnClick = (column: number) => {
    if (isGameOver || currentPlayer instanceof ConnectFourBot || isAIThinking)
      return;

    try {
      const newBoard = new Board(board, column, player.getCounter());
      setBoard(newBoard);

      if ((bot as any).isGameOver(newBoard)) {
        setIsGameOver(true); //player won
        modalRef.current = {
          type: GameOver.WIN,
          message: "You've Won! :D",
        };
        scorePlayers("player");
      } else {
        setCurrentPlayer(bot);
      }
    } catch (e) {
      if (e instanceof InvalidMoveException && e.params) {
        setErrorMessage(
          i18n(
            () => lang.components.connectfour.errors.invalidmove,
            e.params || "",
          ),
        );
      } else if (e instanceof Error) {
        setErrorMessage(e.message);
      } else {
        setErrorMessage(String(e));
      }
    }
  };

  useEffect(() => {
    restartGame();
  }, [boardDimensions]);

  useEffect(() => {
    boardRef.current = board;
  }, [board]);

  useEffect(() => {
    workerRef.current = new Worker(new URL("./worker.ts", import.meta.url), {
      type: "module",
    });

    workerRef.current.onmessage = (e: MessageEvent) => {
      const { column } = e.data;
      const newBoard = new Board(boardRef.current, column, bot.getCounter());
      setBoard(newBoard);

      if ((bot as any).isGameOver(newBoard)) {
        setIsGameOver(true); //bot won
        modalRef.current = {
          type: GameOver.LOSE,
          message: "You've Lost! :(",
        };
        scorePlayers("bot");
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

  return (
    <div className="connect-four w-full sm:p-10 py-20 flex flex-col gap-2 sm:gap-4 items-center bg-neutral shadow-shadow rounded-t-md">
      <h2 className="text-4xl font-bold mb-4">
        <span>{i18n(() => lang.components.connectfour.title)}</span>
      </h2>
      <div className="w-full max-w-120 bg-neutral-opposite p-5 grid grid-cols-[auto_auto_auto] sm:grid-cols-3 rounded-xl ">
        <p className="grid grid-cols-[auto_1fr] gap-2 ml-auto">
          <Icon icon="counter" class="w-6 h-6 text-success self-center" />
          <span className="text-base sm:text-lg text-center self-center">
            {i18n(() => lang.components.connectfour.p1)}
          </span>
          <span className="col-span-2 text-center text-3xl">
            {connect4score.player}
          </span>
        </p>
        <p className="text-center self-center text-2xl mx-4">Vs</p>

        <p className="grid grid-cols-[auto_1fr] gap-2 mr-auto">
          <Icon icon="counter" class="w-6 h-6 text-highlight self-center" />
          <span className="text-base sm:text-lg text-center self-center">
            {i18n(() => lang.components.connectfour.p2)}
          </span>
          <span className="col-span-2 text-center text-3xl">
            {connect4score.bot}
          </span>
        </p>
      </div>

      <div className="relative connectfour-container max-w-full flex gap-2 m-5 mb-10 pt-20 justify-center ">
        {isAIThinking && (
          <span className="absolute top-7 flex items-center gap-2 text-secondary">
            <Icon icon="spinner" class="h-12 w-12 animate-spin " />
            {i18n(() => lang.components.connectfour.messages.botisthinking)}
          </span>
        )}
        {board.isEmpty() && (
          <span className="absolute top-7 h-12 flex items-center gap-2 text-secondary">
            {i18n(() => lang.components.connectfour.messages.instructions)}
          </span>
        )}
        {errorMessage && (
          <span key={Date.now()} className="top-7 fade absolute text-error">
            {errorMessage}!
          </span>
        )}
        <div
          onAnimationEnd={() => {
            if (modalRef.current) {
              window.components.modal.open("gameover", modalRef.current);
              modalRef.current = null;
            }
          }}
          className="relative p-5 flex justify-center scale-75 sm:scale-85 md:scale-100 will-change-transform transform-gpu"
        >
          {board.getCounterPlacements().map((column, col) => (
            <div
              key={col}
              className="flex flex-col-reverse"
              style={
                {
                  "--button-height": `-${boardDimensions.height * 52 + 40}px`,
                } as React.CSSProperties
              }
            >
              <button
                onClick={() => handleColumnClick(col)}
                disabled={isAIThinking || isGameOver}
                className="absolute connectfour-buttons h-[120%] w-10 mx-1.5 z-2 cursor-pointer disabled:cursor-auto"
              />
              {column.map((counter, row) => (
                <div
                  key={row}
                  className="connectfour-cells h-10 w-10 m-1.5 rounded-full flex items-center justify-center"
                >
                  {counter && <CounterComponent counter={counter} />}
                </div>
              ))}
            </div>
          ))}
          <div
            className="absolute top-0 z-1 h-full w-full bg-linear-to-b from-lighter to-glow"
            style={{
              maskImage: `
                ${Array.from(
                  { length: boardDimensions.width * boardDimensions.height },
                  (_, i) => {
                    const col = i % boardDimensions.width;
                    const row = Math.floor(i / boardDimensions.width);
                    const x = col * 52 + 46;
                    const y = row * 52 + 46;
                    return `radial-gradient(circle at ${x}px ${y}px, transparent 20px, black 20px)`;
                  },
                ).join(", ")}
              `,
              maskComposite: "intersect",
            }}
          ></div>
        </div>
        <div className="connectfour-shadow scale-75 sm:scale-85 md:scale-100 bottom-11 sm:bottom-7 md:bottom-1" />
      </div>
      <div className="flex flex-col items-center rounded-3xl overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:gap-10  w-full justify-center sm:items-start">
          {isGameOver ? (
            <button
              onClick={() => restartGame()}
              className="mx-auto sm:mx-none flex gap-2 rounded-full p-2 items-center hover:bg-neutral-opposite active:bg-neutral-opposite cursor-pointer"
            >
              <Icon icon="reload" className="h-8 w-8" strokeWidth="40" />
              {i18n(() => lang.components.connectfour.restart.start)}
            </button>
          ) : (
            <button
              onClick={() => restartGame(true)}
              className="mx-auto sm:mx-0 flex gap-2 rounded-full p-2 items-center hover:bg-neutral-opposite active:bg-neutral-opposite cursor-pointer"
            >
              <Icon icon="reload" className="h-8 w-8" strokeWidth="40" />
              {i18n(() => lang.components.connectfour.restart.surrender)}
            </button>
          )}
          <button
            className={`flex relative gap-2 p-2 rounded-3xl items-center justify-center cursor-pointer hover:bg-neutral-opposite active:bg-neutral-opposite z-0 ${showSettings && "sm:pb-3 bg-neutral-opposite rounded-b-none sm:before:content-[''] sm:before:absolute sm:before:bg-neutral-opposite sm:before:left-10 sm:before:top-0 sm:before:h-50 sm:before:w-100 sm:before:z-[-1]"}`}
            onClick={() => {
              setShowSettings(!showSettings);
            }}
          >
            <Icon icon="gear" class="h-8 w-8" />
            {i18n(() => lang.components.connectfour.settings.text)}
          </button>
        </div>
        {showSettings && (
          <div className="pb-4 sm:p-4 px-10 z-1 w-130 max-w-[70vw] flex flex-col gap-1 sm:rounded-tl-3xl bg-neutral-opposite">
            <Checkbox
              displayName={i18n(
                () => lang.components.connectfour.settings.firstplayer,
              )}
              id="connect4-turn"
              leftLabel={true}
              checked={playerFirst}
              onChange={(e) => {
                setPlayerFirst(e.target.checked);
              }}
            />
            <div className="p-2 w-full flex flex-col sm:flex-row justify-between sm:items-center gap-1 sm:gap-3">
              <label
                htmlFor="connectfour-columns"
                className="whitespace-nowrap"
              >
                {i18n(() => lang.components.connectfour.settings.columns)}
              </label>
              <input
                type="range"
                min="4"
                step="1"
                max="10"
                value={boardDimensions.width}
                onChange={(e) =>
                  setBoardDimensions({
                    ...boardDimensions,
                    width: parseInt(e.target.value),
                  })
                }
                id="connectfour-columns"
                className="w-full sm:w-3/5"
              />
            </div>
            <div className="p-2 w-full flex flex-col sm:flex-row justify-between sm:items-center gap-1 sm:gap-3">
              <label htmlFor="connectfour-rows" className="whitespace-nowrap">
                {i18n(() => lang.components.connectfour.settings.rows)}
              </label>
              <input
                type="range"
                min="4"
                step="1"
                max="10"
                value={boardDimensions.height}
                onChange={(e) =>
                  setBoardDimensions({
                    ...boardDimensions,
                    height: parseInt(e.target.value),
                  })
                }
                id="connectfour-rows"
                className="w-full sm:w-3/5"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConnectFourUI;

const CounterComponent: React.FC<{ counter: Counter }> = ({ counter }) => {
  return (
    <div className="animate-[drop-in_0.5s_ease-in_forwards]">
      {counter === Counter.O ? (
        <Icon icon="counter" class="w-10 h-10 text-highlight" />
      ) : (
        <Icon icon="counter" class="w-10 h-10 text-success" />
      )}
    </div>
  );
};
