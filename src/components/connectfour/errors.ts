/**
 * Exception for invalid moves
 */
export class InvalidMoveException extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidMoveException";
  }
}

/**
 * Exception for timeout
 */
export class TimeoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TimeoutError";
  }
}