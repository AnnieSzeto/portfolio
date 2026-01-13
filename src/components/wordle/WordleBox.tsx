import React, { useEffect, useRef, useState } from "react";
import { setLetter } from "src/stores/wordle";

interface WordleBoxProps {
  row: number;
  index: number;
}

const WordleBox: React.FC<WordleBoxProps> = ({ row, index }) => {
  const [chara, setChara] = useState<string>("A");
  const cardRef = useRef<HTMLDivElement>(null)

  const setCharacter = (e: React.ChangeEvent<HTMLInputElement>) => {
    const char = e.target.value.charCodeAt(0);
    if ((char >= 97 && char <= 122) || (char >= 65 && char <= 90)) {
      setChara(e.target.value.toUpperCase());
      setLetter(e.target.value.toUpperCase(), index);
    }
  };

  useEffect(()=>{
    if (cardRef.current) {
      cardRef.current.style.transform = 'rotateX(180deg)'
    }
  },[cardRef])


  return (
    <React.Fragment>
    <div ref={cardRef} id={`wordle-card-${row}-${index}`} className="wordle-card w-8 h-8 relative flex text-center justify-center transform-3d">
      <div className="w-full h-full border-3 border-red-500 absolute z-[-1] rotate-x-180 bg-white backface-hidden">
        {chara}
      </div>
      <input
        value={chara}
        maxLength={1}
        onChange={setCharacter}
        className="w-full h-full border-2 border-neutral-500 z-1 text-center backface-hidden"
      />
    </div>
    </React.Fragment>
  );
};

export default WordleBox;
