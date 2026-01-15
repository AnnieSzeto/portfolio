import React, { useEffect, useRef, useState } from "react";
import { useStore } from "@nanostores/react";

import { wordle } from "@stores/wordle";
import { wordleGrade, type wordleRows } from "./types";

interface WordleBoxProps {
  row: wordleRows;
  index: number;
  grade: wordleGrade;
}

const WordleBox: React.FC<WordleBoxProps> = ({ row, index, grade }) => {
  const { guessssWord, currentRow, disableInputs} = useStore(wordle);
  const [chara, setChara] = useState<string>(wordle.get()[row][index] || "");

  const colour = {
    [wordleGrade.CORRECT]: "bg-success",
    [wordleGrade.CLOSE]: "bg-warning",
    [wordleGrade.INCORRECT]: "bg-lighter",
  };

  useEffect(() => {
    if (Number(currentRow) === row) {
      setChara(guessssWord[index]);
    }
  }, [currentRow, guessssWord]);

  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (Number(currentRow) > row && cardRef.current) {
      cardRef.current.style.transform = "rotateX(180deg)";
    }
  }, [cardRef, currentRow]);

  return (
    <div
      ref={cardRef}
      id={`wordle-card-${row}-${index}`}
      style={{ transitionDelay: `${index * 200}ms` }}
      className="wordle-card font-bold text-3xl w-14 h-14 relative flex justify-center items-center transform-3d"
      onTransitionEnd={(e) => index !== 4 && e.stopPropagation()}
    >
      <div
        className={`w-full h-full ${colour[grade]} absolute z-[-1] rotate-x-180 text-white backface-hidden flex justify-center items-center`}
        onTransitionEnd={(e) => e.stopPropagation()}
      >
        {chara}
      </div>
      <div className={`w-full h-full ${disableInputs === "true" ? 'bg-lighter2 border-lighter2' : 'border-lighter'} border-2  z-1 text-center backface-hidden flex justify-center items-center`}>
        {chara}
      </div>
    </div>
  );
};

export default WordleBox;
