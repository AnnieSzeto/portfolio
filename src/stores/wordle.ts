import { persistentMap } from "@nanostores/persistent";

import {
  GameOverError,
  InvalidWordLengthError,
  WordNotFoundError,
} from "@components/wordle/errors";
import { GameOver, wordleGrade, type wordleLetters, type wordleRows } from "@components/wordle/types";

import raw from "./words_alpha.txt?raw";

const allwords = raw.split(/\r?\n/);
const getRandomWord = (): string =>
  allwords[Math.floor(Math.random() * allwords.length - 1)].toUpperCase();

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
};

const initialKeyboard = {
  A: "",
  B: "",
  C: "",
  D: "",
  E: "",
  F: "",
  G: "",
  H: "",
  I: "",
  J: "",
  K: "",
  L: "",
  M: "",
  N: "",
  O: "",
  P: "",
  Q: "",
  R: "",
  S: "",
  T: "",
  U: "",
  V: "",
  W: "",
  X: "",
  Y: "",
  Z: "",
};

export const wordle = persistentMap("wordle:", initialState);
export const wordlekeys = persistentMap("wordleKeyboard:", initialKeyboard);

export const resetWordOfTheDay = () => {
  wordle.set({
    ...initialState,
    wordOfTheDay: getRandomWord(),
    resetTimeStamp: Date.now().toString(),
  });
  wordlekeys.set(initialKeyboard)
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
  const keystate = wordlekeys.get();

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
      wordlekeys.setKey(
        letter as keyof typeof initialKeyboard,
        wordleGrade.CORRECT.toString(),
      );
      return wordleGrade.CORRECT;
    } else if (letterCounts.get(letter)! > 0) {
      if (
        keystate[letter as keyof typeof initialKeyboard] !==
        wordleGrade.CORRECT.toString()
      ) {
        wordlekeys.setKey(
          letter as keyof typeof initialKeyboard,
          wordleGrade.CLOSE.toString(),
        );
      }
      letterCounts.set(letter, letterCounts.get(letter)! - 1);
      return wordleGrade.CLOSE;
    } else {
      if (
        !keystate[letter as keyof typeof initialKeyboard]
      ) {
        wordlekeys.setKey(
          letter as keyof typeof initialKeyboard,
          wordleGrade.INCORRECT.toString(),
        );
      }
      return wordleGrade.INCORRECT;
    }
  });
};

export const submitGuess = () => {
  const { currentRow, guessssWord, wordOfTheDay } = wordle.get();
  const row = Number(currentRow) as wordleRows;
  
  try {
    const results = validateWord();
    
    wordle.setKey(row, guessssWord);
    wordle.setKey("guessssWord", "");
    wordle.setKey("currentRow", (row + 1).toString());
    
    if (results.every(r => r === wordleGrade.CORRECT)) {
      throw new GameOverError(GameOver.WIN);
    }
    if (row >= 5) {
      throw new GameOverError(GameOver.LOSE, wordOfTheDay);
    }
    
    return { status: null, error: null };
    
  } catch (e) {
    if (e instanceof GameOverError) {
      wordle.setKey('disableInputs', 'true');
      return { status: e.status, message: e.message, error: null };
    } else if (e instanceof WordNotFoundError) {
      wordle.setKey("message", "This word is not in the list!");
    } else if (e instanceof InvalidWordLengthError) {
      wordle.setKey("message", "Word must be 5 letters!");
    }
    wordle.setKey("messageTimeStamp", Date.now().toString());
    
    return { status: null, error: 'validation' };
  }
};