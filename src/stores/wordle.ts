import { persistentMap } from "@nanostores/persistent";

import {
  InvalidWordLengthError,
  WordNotFoundError,
} from "@components/wordle/errors";
import { wordleGrade } from "@components/wordle/types";

import raw from "./words_alpha.txt?raw";

const allwords = raw.split(/\r?\n/);
const getRandomWord = ():string => allwords[Math.floor(Math.random() * allwords.length - 1)].toUpperCase();

const initialState = {
  wordOfTheDay: getRandomWord(),
  guessssWord: "",
  currentRow: "0",
  0: "",
  1: "",
  2: "",
  3: "",
  4: "",
  5: "",
  message: "",
  messageTimeStamp: "",
  resetTimeStamp: "",
  disableInputs: "false",
}

export const wordle = persistentMap("wordle:", initialState);

export const resetWordOfTheDay = () => {
  wordle.set({
    ...initialState,
    wordOfTheDay: getRandomWord(),
    resetTimeStamp: Date.now().toString(),
  })
};

export const focusOnInput = () => {
  (
    document.querySelector(
      `#wordle-line-${wordle.get().currentRow} input`,
    ) as HTMLInputElement
  )?.focus();
};

export const validateWord = (word?: string) => {
  const { wordOfTheDay, guessssWord } = wordle.get();

  const checkWord = word || guessssWord;

  if (checkWord.length !== 5)
    throw new InvalidWordLengthError(checkWord.length);
  if (!allwords.includes(checkWord.toLowerCase()))
    throw new WordNotFoundError(checkWord);

  const letterCounts = new Map<string, number>();
  wordOfTheDay.split("").forEach((letter, i) => {
    if (checkWord[i] !== letter) {
      letterCounts.set(letter, (letterCounts.get(letter) || 0) + 1);
    }
  });

  return checkWord.split("").map((letter, index) => {
    if (letter === wordOfTheDay[index]) {
      return wordleGrade.CORRECT;
    } else if (letterCounts.get(letter)! > 0) {
      letterCounts.set(letter, letterCounts.get(letter)! - 1);
      return wordleGrade.CLOSE;
    } else {
      return wordleGrade.INCORRECT;
    }
  });
};
