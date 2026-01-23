import React, { useEffect, useRef, useState } from "react";
import { useStore } from "@nanostores/react";

import Icon from "@utils/Icon";
import { wordle, resetWordOfTheDay, focusOnInput } from "@stores/wordle";
import WordleLine from "./WordleLine";
import WordleKeyboard from "./WordleKeyboard";
import type { GameOver, wordleRows } from "./types";
import "./wordle.css";

const WordleNotification: React.FC = () => {
  const { message, messageTimeStamp } = useStore(wordle);

  return (
    <span key={messageTimeStamp} className="fade text-error">
      {message}
    </span>
  );
};

const Wordle: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const { resetTimeStamp } = useStore(wordle);
  const [showKeyboard, setShowKeyboard] = useState(false);
  const keyboardRef = useRef<HTMLDivElement>(null);
  const pendingModalRef = useRef<{ type: GameOver; message: string } | null>(
    null,
  );

  useEffect(() => {
    console.log("Word of the day", wordle.get().wordOfTheDay);
    setIsClient(true);
    focusOnInput();
  }, []);

  const rows = [0, 1, 2, 3, 4, 5];

  useEffect(() => {
    if (!keyboardRef.current) return;
    if (showKeyboard) {
      keyboardRef.current.style.translate = "0 0";
    } else {
      keyboardRef.current.style.translate = "";
    }
  }, [showKeyboard]);

  return (
    <div
      className="wordle w-full sm:p-10 py-20 flex flex-col gap-2 sm:gap-4 items-center bg-neutral shadow-shadow rounded-t-md"
      onClick={focusOnInput}
    >
      <h2 className="text-4xl font-bold">
        <span>Mini-Wordle :D</span>
      </h2>
      <button
        className="flex gap-2 rounded-full p-2 items-center hover:bg-neutral-opposite active:bg-neutral-opposite cursor-pointer"
        onClick={resetWordOfTheDay}
      >
        <Icon icon="reload" className="h-8 w-8" strokeWidth="40" />
        <span className="pr-2">Reset Word</span>
      </button>

      <div
        key={resetTimeStamp}
        className="wordle-grid flex flex-col gap-1 relative justify-center items-center"
      >
        {rows.map((row, index) => (
          <WordleLine
            modalRef={pendingModalRef}
            key={index}
            row={index as wordleRows}
          />
        ))}
        {!isClient && (
          <Icon
            icon="spinner"
            class="absolute h-15 w-15 animate-spin text-faded"
          />
        )}
      </div>
      <div className="h-8">{isClient && <WordleNotification />}</div>
      <button
        className="flex gap-3 rounded-full p-2 px-4 items-center hover:bg-neutral-opposite active:bg-neutral-opposite cursor-pointer"
        onClick={() => setShowKeyboard(!showKeyboard)}
      >
        <Icon icon="keyboard" className="h-8 w-8" />
        Toggle Keyboard
      </button>
      {isClient && (
        <WordleKeyboard
          modalRef={pendingModalRef}
          keyboardRef={keyboardRef}
          closeKeyboard={setShowKeyboard}
        />
      )}
    </div>
  );
};

export default Wordle;
