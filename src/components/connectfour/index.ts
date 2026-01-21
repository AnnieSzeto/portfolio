import { InvalidMoveException, TimeoutError } from "./errors";
import { Counter } from "./types";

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

  constructor(
    configOrBoard: GameConfig | Board,
    column?: number,
    counter?: Counter,
  ) {
    if (configOrBoard instanceof GameConfig) {
      // Initialize empty board
      this.config = configOrBoard;
      this.counterPlacements = Array(this.config.getWidth())
        .fill(null)
        .map(() => Array(this.config.getHeight()).fill(null));
    } else {
      // Copy constructor with move
      const board = configOrBoard;
      this.config = board.config;

      // Deep copy the board
      this.counterPlacements = board.counterPlacements.map((col) => [...col]);

      // Apply the move if provided
      if (column !== undefined && counter !== undefined) {
        this.placeCounter(column, counter);
      }
    }
  }

  private placeCounter(column: number, counter: Counter): void {
    // Find the lowest empty position in the column
    for (let y = 0; y < this.config.getHeight(); y++) {
      if (this.counterPlacements[column][y] === null) {
        this.counterPlacements[column][y] = counter;
        return;
      }
    }
    throw new InvalidMoveException(`Column ${column} is full`);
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
}

export abstract class Player {
  constructor(
    private counter: Counter,
    private name: string,
  ) {}

  abstract makeMove(board: Board): number;

  getCounter(): Counter {
    return this.counter;
  }

  getName(): string {
    return this.name;
  }
}

export class TylerTheConnector extends Player {
  private static readonly MAX_DEPTH = 100;
  private readonly columnWeights = [0, 1, 4, 8, 14, 14, 8, 4, 1, 0];

  constructor(counter: Counter) {
    super(counter, "TylerTheConnector");
  }

  makeMove(board: Board): number {
    let bestMove = -1;
    const startTime = Date.now();
    const timeLimit = 6000; // 10 seconds in milliseconds

    for (let depth = 1; depth <= TylerTheConnector.MAX_DEPTH; depth++) {
      console.log(`Depth: ${depth}`);
      let currentBestMove = -1;

      try {
        currentBestMove = this.iterativeDeepeningMinimax(
          board,
          depth,
          startTime,
          timeLimit,
        );
      } catch (e) {
        if (e instanceof TimeoutError) {
          console.log(`TimeoutException: ${e.message}`);
          break;
        }
        throw e;
      }

      if (currentBestMove !== -1) {
        bestMove = currentBestMove;
        console.log(`Best move: ${bestMove}`);
      }
    }

    console.log(`Final best move: ${bestMove}`);
    return bestMove;
  }

  private iterativeDeepeningMinimax(
    board: Board,
    depth: number,
    startTime: number,
    timeLimit: number,
  ): number {
    let bestMove = -1;
    let bestScore = Number.MIN_SAFE_INTEGER;

    for (let col = 0; col < board.getConfig().getWidth(); col++) {
      if (this.isColumnPlayable(board, col)) {
        // Check if we're running out of time
        if (Date.now() - startTime >= timeLimit - 500) {
          throw new TimeoutError("Time limit reached");
        }

        try {
          const newBoard = new Board(board, col, this.getCounter());
          const score = this.minimax(
            newBoard,
            depth - 1,
            false,
            Number.MIN_SAFE_INTEGER,
            Number.MAX_SAFE_INTEGER,
            startTime,
            timeLimit,
            depth,
          );
          // console.log(`Column ${col}: score = ${score}`); // ADD THIS

          if (score > bestScore) {
            bestScore = score;
            bestMove = col;
          }
        } catch (e) {
          if (e instanceof InvalidMoveException) {
            // Skip invalid moves
            continue;
          }
          throw e;
        }
      }
    }

    // console.log(`best score: ${bestScore}`);
    return bestMove;
  }

  private minimax(
    board: Board,
    depth: number,
    isMaximising: boolean,
    alpha: number,
    beta: number,
    startTime: number,
    timeLimit: number,
    searchDepth: number,
  ): number {
    if (Date.now() - startTime >= timeLimit - 500) {
      throw new TimeoutError("Time limit reached");
    }

    if (depth === 0 || this.isGameOver(board)) {
      return this.evaluateBoard(board);
    }

    if (isMaximising) {
      let maxEval = Number.MIN_SAFE_INTEGER;
      for (let col = 0; col < board.getConfig().getWidth(); col++) {
        if (this.isColumnPlayable(board, col)) {
          try {
            const newBoard = new Board(board, col, this.getCounter());
            const eval_ = this.minimax(
              newBoard,
              depth - 1,
              false,
              alpha,
              beta,
              startTime,
              timeLimit,
              searchDepth,
            );
            maxEval = Math.max(maxEval, eval_);
            alpha = Math.max(alpha, eval_);
            if (beta <= alpha) break; // Alpha-beta pruning
          } catch (e) {
            if (e instanceof InvalidMoveException) {
              continue;
            }
            throw e;
          }
        }
      }
      return maxEval;
    } else {
      let minEval = Number.MAX_SAFE_INTEGER;
      const opponentCounter = Counter.getOther(this.getCounter());
      for (let col = 0; col < board.getConfig().getWidth(); col++) {
        if (this.isColumnPlayable(board, col)) {
          try {
            const newBoard = new Board(board, col, opponentCounter);
            const eval_ = this.minimax(
              newBoard,
              depth - 1,
              true,
              alpha,
              beta,
              startTime,
              timeLimit,
              searchDepth,
            );
            minEval = Math.min(minEval, eval_);
            beta = Math.min(beta, eval_);
            if (beta <= alpha) break; // Alpha-beta pruning
          } catch (e) {
            if (e instanceof InvalidMoveException) {
              continue;
            }
            throw e;
          }
        }
      }
      return minEval;
    }
  }

  private isGameOver(board: Board): boolean {
    // Check for a win or draw
    for (let x = 0; x < board.getConfig().getWidth(); x++) {
      for (let y = 0; y < board.getConfig().getHeight(); y++) {
        const position = new Position(x, y);
        if (board.hasCounterAtPosition(position)) {
          const counter = board.getCounterAtPosition(position);
          if (counter === null) continue;

          // Check horizontal, vertical, and diagonal directions
          if (
            this.checkDirection(board, position, counter, 1, 0) || // Horizontal
            this.checkDirection(board, position, counter, 0, 1) || // Vertical
            this.checkDirection(board, position, counter, 1, 1) || // Diagonal \
            this.checkDirection(board, position, counter, 1, -1) // Diagonal /
          ) {
            return true; // Winning condition
          }
        }
      }
    }

    // Check if the board is full (draw)
    for (let col = 0; col < board.getConfig().getWidth(); col++) {
      if (this.isColumnPlayable(board, col)) {
        return false; // Not a draw yet
      }
    }

    return true; // Game over (draw or win)
  }

  private checkDirection(
    board: Board,
    position: Position,
    counter: Counter,
    dx: number,
    dy: number,
  ): boolean {
    let count = 0;
    const x = position.getX();
    const y = position.getY();

    // Count consecutive counters in the specified direction
    for (let i = 0; i < 4; i++) {
      const newPosition = new Position(x + i * dx, y + i * dy);
      if (
        board.isWithinBoard(newPosition) &&
        counter === board.getCounterAtPosition(newPosition)
      ) {
        count++;
      } else {
        break;
      }
    }

    return count === 4; // Return true if 4 counters are connected
  }

  private evaluateBoard(board: Board): number {
    let score = 0;

    // Evaluate each position on the board
    for (let x = 0; x < board.getConfig().getWidth(); x++) {
      for (let y = 0; y < board.getConfig().getHeight(); y++) {
        const position = new Position(x, y);
        if (board.hasCounterAtPosition(position)) {
          const counter = board.getCounterAtPosition(position);
          if (counter === null) continue;

          const positionScore = this.evaluatePosition(board, position, counter);
          const positionWeight = this.getPositionWeight(
            x,
            board.getConfig().getWidth(),
          );

          if (counter === this.getCounter()) {
            score += positionScore;
            score += positionWeight;

            if (positionScore >= 400) {
              score += 5000; // reward for strong positions
            }
          } else {
            score -= positionScore;
            score -= positionWeight;

            // Extra penalty for opponent threats
            if (positionScore > 400) {
              score -= 15000;
            }
          }
        }
      }
    }

    return score;
  }

  // Centre Control
  private getPositionWeight(column: number, boardWidth: number): number {
    if (boardWidth === this.columnWeights.length) {
      return this.columnWeights[column];
    }
    return 0;
  }

  private evaluatePosition(
    board: Board,
    position: Position,
    counter: Counter,
  ): number {
    let score = 0;

    // Check all directions from this position
    score += this.scoreDirection(board, position, counter, 1, 0); // Horizontal
    score += this.scoreDirection(board, position, counter, 0, 1); // Vertical
    score += this.scoreDirection(board, position, counter, 1, 1); // Diagonal \
    score += this.scoreDirection(board, position, counter, 1, -1); // Diagonal /

    return score;
  }

  private scoreDirection(
    board: Board,
    position: Position,
    counter: Counter,
    dx: number,
    dy: number,
  ): number {
    const x = position.getX();
    const y = position.getY();

    let count = 0;
    let openStart = 0;
    let openEnd = 0;
    let gaps = 0;
    let inARow = 0;
    let maxCount = 0;
    let maxInARow = 0;
    let maxScore = 0;
    let previousPiece: Counter | null = null;

    const previousPosition = new Position(x - 4 * dx, y - 4 * dy);
    if (
      board.isWithinBoard(previousPosition) &&
      !board.hasCounterAtPosition(previousPosition)
    ) {
      openStart = 1;
    }

    for (let i = -3; i <= 3; i++) {
      const newPosition = new Position(x + i * dx, y + i * dy);
      const piece = board.getCounterAtPosition(newPosition);

      if (board.isWithinBoard(newPosition)) {
        if (piece === counter) {
          count++;
          inARow++;
        } else if (piece === null) {
          maxInARow = Math.max(maxInARow, inARow);
          inARow = 0;
          if (previousPiece === counter) {
            gaps++;
          } else {
            count > 0
              ? gaps > 0
                ? ((gaps -= 1), (openEnd = 1))
                : (openEnd = 1)
              : (openStart = 1);
          }
        } else {
          if (previousPiece === null) {
            gaps > 0 ? (gaps -= 1) : (openStart = 0);
            openEnd = 1;
          }
          maxCount = Math.max(maxCount, count);
          maxScore = Math.max(
            maxScore,
            this.calculateScore(maxCount, gaps, openStart + openEnd, maxInARow),
          );
          count = 0;
          openStart = 0;
          openEnd = 0;
          gaps = 0;
          inARow = 0;
        }
        previousPiece = piece;
      }
    }

    maxCount = Math.max(maxCount, count);
    maxInARow = Math.max(maxInARow, inARow);

    const nextPosition = new Position(x + 4 * dx, y + 4 * dy);
    if (
      board.isWithinBoard(nextPosition) &&
      !board.hasCounterAtPosition(nextPosition)
    ) {
      openEnd = 1;
    }

    return Math.max(
      maxScore,
      this.calculateScore(maxCount, gaps, openStart + openEnd, maxInARow),
    );
  }

  private calculateScore(
    count: number,
    gaps: number,
    openEnds: number,
    maxInARow: number,
  ): number {
    if (maxInARow === 4) {
      return 10000;
    } else if (count >= 3 && gaps === 1) {
      if (openEnds >= 1) {
        return 400; // _XX_X
      }
      return 350; // XX_X
    } else if (maxInARow === 3 && openEnds === 2) {
      return 400; // _XXX_
    } else if (maxInARow === 3 && openEnds === 1) {
      return 300; // XXX_
    } else if (maxInARow === 2 && gaps === 1 && openEnds >= 1) {
      return 30; // X_X_, _X_X_
    } else if (maxInARow === 2 && openEnds === 2) {
      return 20; // _XX_
    } else if (maxInARow === 2 && openEnds === 1) {
      return 10; // XX_
    }
    return 0;
  }

  private isColumnPlayable(board: Board, col: number): boolean {
    const position = new Position(col, board.getConfig().getHeight() - 1);
    return (
      board.isWithinBoard(position) && !board.hasCounterAtPosition(position)
    );
  }
}
