import { InvalidMoveException } from "./errors";

export enum Counter {
  X = "X",
  O = "O",
}

export namespace Counter {
  export function getOther(counter: Counter): Counter {
    return counter === Counter.X ? Counter.O : Counter.X;
  }

  export function getStringRepresentation(counter: Counter): string {
    return counter;
  }
}

export class Position {
  constructor(
    private x: number,
    private y: number,
  ) {}

  getX(): number {
    return this.x;
  }

  getY(): number {
    return this.y;
  }
}

export class GameConfig {
  constructor(
    private width: number,
    private height: number,
    private numInARow: number,
  ) {}

  getWidth(): number {
    return this.width;
  }

  getHeight(): number {
    return this.height;
  }

  getNumInARow(): number {
    return this.numInARow;
  }
}

export class Board {
  private counterPlacements: (Counter | null)[][];
  private config: GameConfig;
  private totalCounters: number = 0;

  constructor(
    configOrBoard: GameConfig | Board,
    column?: number,
    counter?: Counter,
  ) {
    if (configOrBoard instanceof GameConfig) {
      this.config = configOrBoard;
      this.counterPlacements = Array(this.config.getWidth())
        .fill(null)
        .map(() => Array(this.config.getHeight()).fill(null));
    } else {
      const board = configOrBoard;
      this.config = board.config;
      this.totalCounters = board.totalCounters;
      this.counterPlacements = board.counterPlacements.map((col) => [...col]);

      if (column !== undefined && counter !== undefined) {
        this.placeCounter(column, counter);
      }
    }
  }

  private placeCounter(column: number, counter: Counter): void {
    for (let y = 0; y < this.config.getHeight(); y++) {
      if (this.counterPlacements[column][y] === null) {
        this.counterPlacements[column][y] = counter;
        this.totalCounters++;
        return;
      }
    }
    throw new InvalidMoveException(
      (column + 1).toString(),
    );
  }

  getConfig(): GameConfig {
    return this.config;
  }

  getCounterPlacements(): (Counter | null)[][] {
    return this.counterPlacements;
  }

  isWithinBoard(position: Position): boolean {
    return (
      position.getX() >= 0 &&
      position.getX() < this.config.getWidth() &&
      position.getY() >= 0 &&
      position.getY() < this.config.getHeight()
    );
  }

  hasCounterAtPosition(position: Position): boolean {
    if (!this.isWithinBoard(position)) {
      return false;
    }
    return this.counterPlacements[position.getX()][position.getY()] !== null;
  }

  getCounterAtPosition(position: Position): Counter | null {
    if (!this.isWithinBoard(position)) {
      return null;
    }
    return this.counterPlacements[position.getX()][position.getY()];
  }

  getTotalCounters(): number {
    return this.totalCounters;
  }

  isEmpty(): boolean {
    return this.totalCounters === 0;
  }
}

export class Player {
  constructor(
    private counter: Counter,
    private name: string,
  ) {}

  makeMove(board: Board, column?: number): number {
    if (column === undefined) {
      throw new Error("Column must be provided");
    }
    return column;
  }

  getCounter(): Counter {
    return this.counter;
  }

  getName(): string {
    return this.name;
  }
}
