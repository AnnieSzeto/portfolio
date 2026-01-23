export class InvalidMoveException extends Error {
  constructor(public readonly params?: string) {
    super("The selected column is full");
    this.name = "InvalidMoveException";
  }
}

export class TimeoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TimeoutError";
  }
}

export enum GameOver {
  WIN = "win",
  LOSE = "lose",
}
