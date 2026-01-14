import React, { useEffect } from "react";
import { wordle, resetWordOfTheDay, focusOnInput } from "@stores/wordle";
import WordleLine from "./WordleLine";
import "./wordle.css";
import { useStore } from "@nanostores/react";
import type { wordleRows } from "./types";
import Icon from "@utils/Icon";

const WordleNotification: React.FC = () => {
  const { message, messageTimeStamp } = useStore(wordle);

  return (
    <span key={messageTimeStamp} className="fade h-8">
      {message}
    </span>
  );
};

const Wordle: React.FC = () => {
  console.log(wordle.get().wordOfTheDay);
  const { resetTimeStamp } = useStore(wordle);

  useEffect(() => {
    focusOnInput();
    window.components?.modal?.open('wordle-gameover', 'hi')
  }, []);

  const rows = [0, 1, 2, 3, 4, 5];

  return (
    <div
      className="wordle mx-auto w-full min-w-100 max-w-250 p-10 flex flex-col gap-8 items-center bg-neutral shadow-shadow rounded-md"
      onClick={focusOnInput}
    >
      <h2 className="text-4xl font-bold">
        <span>Mini-Wordle :D</span>
      </h2>
      <details className="w-full min-w-50 max-w-100">
        <summary className="">Click for notes</summary>
        <p>time? some fun fact abt myself and playing wordle?</p>
      </details>

      <div key={resetTimeStamp} className="flex flex-col gap-1">
        {rows.map((row, index) => (
          <WordleLine key={index} row={index as wordleRows} />
        ))}
      </div>
      <WordleNotification />

      <button
        className="flex gap-2 rounded-full p-2 items-center hover:bg-neutral-opposite cursor-pointer"
        onClick={resetWordOfTheDay}
      >
        <Icon icon="reload" className="h-8 w-8" strokeWidth="40" />
        <span className="pr-2">Reset Word</span>
      </button>
    </div>
  );
};

export default Wordle;
