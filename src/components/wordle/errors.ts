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
  public readonly won: boolean;
  
  constructor(won: boolean, word?: string) {
    const message = won 
      ? `Congratulations! You won!` 
      : `Game Over! The word was ${word}`;
    super(message);
    this.name = "GameOverError";
    this.won = won;
  }
}