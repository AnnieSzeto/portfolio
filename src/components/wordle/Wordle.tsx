import React, { useEffect } from "react";
import {
  wordle,
  resetWordOfTheDay,
  focusOnInput,
} from "@stores/wordle";
import WordleLine from "./WordleLine";
import "./wordle.css";
import { useStore } from "@nanostores/react";
import type { wordleRows } from "./types";

const WordleNotification: React.FC = () => {
  const { message, messageTimeStamp } = useStore(wordle);

  return (
    <span key={messageTimeStamp} className="fade">
      {message}
    </span>
  );
};

const Wordle: React.FC = () => {
  const { currentRow } = useStore(wordle);

  useEffect(() => {
    focusOnInput();
  }, []);

  const rows = [0, 1, 2, 3, 4, 5];

  return (
    <div
      className="wordle mx-auto w-full min-w-100 max-w-250 p-10 flex flex-col gap-8 items-center bg-neutral shadow-shadow rounded-md"
      onClick={focusOnInput}
    >
      <details className="">
        <summary className="flex text-4xl font-bold">
          <h2>
            <span>Mini-Wordle :D</span>
          </h2>
        </summary>
        <p>time? some fun fact abt myself and playing wordle?</p>
      </details>

      <div className="flex flex-col gap-1">
        {rows.map((row, index) => (
          <WordleLine row={index as wordleRows} />
        ))}
      </div>
      <WordleNotification />

      <button className="border active:bg-white" onClick={resetWordOfTheDay}>
        Reset Word
      </button>
    </div>
  );
};

export default Wordle;
