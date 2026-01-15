import { useRef, useState } from "react";
import { useStore } from "@nanostores/react";

import { validateWord, wordle } from "@stores/wordle";
import WordleBox from "./WordleBox";
import { GameOverError, InvalidWordLengthError, WordNotFoundError } from "./errors";
import { GameOver, wordleGrade, type wordleRows } from "./types";

interface WordleLineProps {
  row: wordleRows;
}

const WordleLine: React.FC<WordleLineProps> = ({ row }) => {
  const { currentRow, disableInputs } = useStore(wordle);
  const initialWord = wordle.get()[row];

  const [letters, setLetters] = useState(
    initialWord ? validateWord(initialWord) : [0, 0, 0, 0, 0],
  );
  const [word, setWord] = useState<string>(initialWord || wordle.get().guessssWord ||  '');
  const [incorrect, setIncorrect] = useState<"" | "shake">("");
  const pendingModalRef = useRef<{ type: GameOver; message: string } | null>(null);

  const updateWord = (e: React.ChangeEvent<HTMLInputElement>) => {
    wordle.setKey("guessssWord", e.target.value.toUpperCase());
    setWord(e.target.value.toUpperCase());
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    e.stopPropagation();

    if (!/[a-zA-Z]/i.test(e.key)) e.preventDefault();

    else if (e.key === "Enter") {
      e.preventDefault();
      try {
        setIncorrect("");
        const results = validateWord()
        setLetters(results);
        wordle.setKey("currentRow", (row + 1).toString());
        wordle.setKey("guessssWord", "");
        wordle.setKey(row, word);

        if (results.every(r => r === wordleGrade.CORRECT)) {
          throw new GameOverError(GameOver.WIN);
        }

        const nextLine = (document.querySelector(`#wordle-line-${row + 1} input`) as HTMLInputElement)
        if (nextLine) {
          nextLine.focus();
        } else {
          throw new GameOverError(GameOver.LOSE, wordle.get().wordOfTheDay);
        }

      } catch (e) {
        if (e instanceof GameOverError) {
          pendingModalRef.current = { type: e.status, message: e.message };
          wordle.setKey('disableInputs', 'true')
        } else {
          if (e instanceof WordNotFoundError) {
            wordle.setKey("message", "This word is not in the list!");
          } else if (e instanceof InvalidWordLengthError) {
            wordle.setKey("message", "Word must be 5 letters!");
          }
          setIncorrect("shake");
          wordle.setKey("messageTimeStamp", Date.now().toString());
        }
      }
    }
  };

  return (
    <div
      onAnimationEnd={() => setIncorrect("")}
      className={`flex gap-1 ${incorrect}`}
      id={`wordle-line-${row}`}
      onTransitionEnd={() => {
        if (pendingModalRef.current) {
          window.components.modal.open('wordle-gameover', pendingModalRef.current);
          pendingModalRef.current = null;
        }
    }}
    >
      <input
        className="border absolute opacity-0"
        maxLength={5}
        onChange={updateWord}
        onKeyDown={handleKeyDown}
        value={word}
        readOnly={!(Number(currentRow) === row)}
        disabled={disableInputs === "true"}
      />
      {letters.map((letter, index) => (
        <WordleBox key={index} index={index} row={row} grade={letter} />
      ))}
    </div>
  );
};

export default WordleLine;
