import { GameOver } from "./types";

export class InvalidWordLengthError extends Error {
  constructor(length: number) {
    super(`Word must be 5 letters, got ${length}`);
    this.name = "InvalidWordLengthError";
  }
}

export class WordNotFoundError extends Error {
  constructor(word: string) {
    super(`Word "${word}" not found in dictionary`);
    this.name = "WordNotFoundError";
  }
}

export class GameOverError extends Error {
  public readonly status: GameOver;
  
  constructor(status: GameOver, word?: string) {
    const message = status === GameOver.WIN
      ? `You've won!` 
      : `The word was ${word}`;
    super(message);
    this.name = "GameOverError";
    this.status = status;
  }
}