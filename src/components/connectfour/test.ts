// test-minimax.ts

import { GameConfig, Board, Position, TylerTheConnector } from "./index";
import { InvalidMoveException, TimeoutError } from "./errors";
import { Counter } from "./types";

/**
 * Print board to console
 */
export function printBoard(board: Board): void {
  console.log();
  const cBoard = board.getCounterPlacements();
  const tempBoard: (Counter | null)[][] = Array(cBoard[0].length)
    .fill(null)
    .map(() => Array(cBoard.length).fill(null));

  for (let i = 0; i < cBoard[0].length; i++) {
    for (let j = cBoard.length - 1; j >= 0; j--) {
      tempBoard[i][j] = cBoard[j][i];
    }
  }

  tempBoard.reverse();

  tempBoard.forEach((row) => {
    process.stdout.write("| ");
    row.forEach((c) => {
      const character = c === null ? " " : c;
      process.stdout.write(character + " | ");
    });
    console.log();
  });
}

/**
 * Rotate board
 */
function rotateBoard(board: (Counter | null)[][]): (Counter | null)[][] {
  const newBoard: (Counter | null)[][] = Array(board[0].length)
    .fill(null)
    .map(() => Array(board.length).fill(null));

  for (let i = 0; i < board[0].length; i++) {
    for (let j = board.length - 1; j >= 0; j--) {
      newBoard[i][j] = board[j][i];
    }
  }
  return newBoard;
}

/**
 * Test: Should return move
 */
function shouldReturnMove(): void {
  const width = 10;
  const height = 8;

  const homePlayer = new TylerTheConnector(Counter.O);

  let counters: (Counter | null)[][] = Array(height)
    .fill(null)
    .map(() => Array(width).fill(null));

  counters[7] = [null, null, null, null, null, null, null, null, null, null];
  counters[6] = [null, null, null, null, null, null, null, null, null, null];
  counters[5] = [null, null, null, null, null, null, null, null, null, null];
  counters[4] = [null, null, null, null, null, null, null, null, null, null];
  counters[3] = [null, null, null, null, null, null, null, null, null, null];
  counters[2] = [null, null, null, null, null, null, null, null, null, null];
  counters[1] = [
    null,
    Counter.O,
    null,
    Counter.O,
    null,
    null,
    null,
    null,
    null,
    null,
  ];
  counters[0] = [
    null,
    Counter.X,
    Counter.O,
    Counter.X,
    null,
    null,
    null,
    Counter.O,
    Counter.O,
    null,
  ];

  counters = rotateBoard(counters);

  try {
    const board = new Board(new GameConfig(width, height, 4));
    for (let x = 0; x < width; x++) {
      for (let y = 0; y < height; y++) {
        (board as any).counterPlacements[x][y] = counters[x][y];
      }
    }

    printBoard(board);
    const board1 = new Board(board, homePlayer.makeMove(board), Counter.O);
    printBoard(board1);
  } catch (e) {
    if (e instanceof InvalidMoveException) {
      console.log("invalid move");
    }
  }
}

function simulateGame(): void {
  console.log("\n🧪 TEST: simulateGame\n");

  let board = new Board(new GameConfig(10, 8, 4));
  const ai = new TylerTheConnector(Counter.X);
  const ai2 = new TylerTheConnector(Counter.O);

  while (!(ai as any).isGameOver(board)) {
    const chosenColumn = ai.makeMove(board);
    board = new Board(board, chosenColumn, Counter.X);
    printBoard(board);

    if (!(ai as any).isGameOver(board)) {
      const chosenColumn = ai2.makeMove(board);
      board = new Board(board, chosenColumn, Counter.O);
      printBoard(board);
    }
  }

  printBoard(board);
  console.log("gameover");
}

function testScoreDirectionThreeGap(): void {
  console.log("\n🧪 TEST: testScoreDirectionThreeGap\n");

  let board = new Board(new GameConfig(10, 8, 4));
  const ai = new TylerTheConnector(Counter.X);

  board = new Board(board, 2, Counter.X);
  board = new Board(board, 3, Counter.X);
  board = new Board(board, 5, Counter.X);
  board = new Board(board, 6, Counter.O);

  printBoard(board);
  const score = (ai as any).scoreDirection(
    board,
    new Position(2, 0),
    Counter.X,
    1,
    0,
  );

  console.log(`Score: ${score}`);
  console.log(score === 400 ? "✅ PASS" : "❌ FAIL");
}

function testScoreDirectionTwoGap(): void {
  console.log("\n🧪 TEST: testScoreDirectionTwoGap\n");

  let board = new Board(new GameConfig(10, 8, 4));
  const ai = new TylerTheConnector(Counter.X);

  board = new Board(board, 1, Counter.X);
  board = new Board(board, 2, Counter.X);

  printBoard(board);
  const score = (ai as any).scoreDirection(
    board,
    new Position(1, 0),
    Counter.X,
    1,
    0,
  );

  console.log(`Score: ${score}`);
  console.log(score === 20 ? "✅ PASS" : "❌ FAIL");
}

function testScoreDirection(): void {
  console.log("\n🧪 TEST: testScoreDirectionTwoGap\n");

  let board = new Board(new GameConfig(10, 8, 4));
  const ai = new TylerTheConnector(Counter.X);

  board = new Board(board, 1, Counter.X);
  board = new Board(board, 2, Counter.X);

  printBoard(board);
  const score = (ai as any).scoreDirection(
    board,
    new Position(1, 0),
    Counter.X,
    1,
    0,
  );

  console.log(`Score: ${score}`);
  console.log(score === 20 ? "✅ PASS" : "❌ FAIL");
}

function testIsGameOver(): void {
  console.log("\n🧪 TEST: testIsGameOver\n");

  let board = new Board(new GameConfig(10, 8, 4));
  const ai = new TylerTheConnector(Counter.X);

  board = new Board(board, 0, Counter.X);
  board = new Board(board, 0, Counter.X);
  board = new Board(board, 0, Counter.X);
  board = new Board(board, 0, Counter.X);

  printBoard(board);
  const isGameOver = (ai as any).isGameOver(board);

  console.log(`Is game over: ${isGameOver}`);
  console.log(isGameOver ? "✅ PASS" : "❌ FAIL");
}

function testOpponentAboutToWinInColumn1(): void {
  console.log("\n🧪 TEST: testOpponentAboutToWinInColumn1\n");

  let board = new Board(new GameConfig(10, 8, 4));

  board = new Board(board, 1, Counter.X);
  board = new Board(board, 2, Counter.O);
  board = new Board(board, 3, Counter.X);
  board = new Board(board, 4, Counter.X);
  board = new Board(board, 6, Counter.O);
  board = new Board(board, 7, Counter.O);
  board = new Board(board, 5, Counter.O);
  board = new Board(board, 8, Counter.X);
  board = new Board(board, 2, Counter.O);
  board = new Board(board, 3, Counter.O);
  board = new Board(board, 4, Counter.O);
  board = new Board(board, 5, Counter.X);
  board = new Board(board, 6, Counter.O);
  board = new Board(board, 3, Counter.X);
  board = new Board(board, 4, Counter.X);
  board = new Board(board, 5, Counter.O);
  board = new Board(board, 3, Counter.X);
  board = new Board(board, 4, Counter.X);
  board = new Board(board, 5, Counter.O);
  board = new Board(board, 5, Counter.O);
  board = new Board(board, 5, Counter.X);

  printBoard(board);

  const aiPlayer = new TylerTheConnector(Counter.X);
  const chosenColumn = aiPlayer.makeMove(board);

  const newBoard = new Board(board, chosenColumn, Counter.X);
  console.log("Board after AI move:");
  printBoard(newBoard);
  console.log(
    chosenColumn === 1
      ? "✅ PASS: AI blocked opponent's winning move!"
      : "❌ FAIL: AI did not block the opponent's winning move!",
  );
}

function testImAboutToWinInToo(): void {
  console.log("\n🧪 TEST: testOpponentAboutToWinInColumn1\n");

  let board = new Board(new GameConfig(10, 8, 4));

  board = new Board(board, 1, Counter.X);
  board = new Board(board, 2, Counter.O);
  board = new Board(board, 2, Counter.O);
  board = new Board(board, 3, Counter.X);
  board = new Board(board, 3, Counter.O);
  board = new Board(board, 3, Counter.X);
  board = new Board(board, 3, Counter.X);
  board = new Board(board, 4, Counter.X);
  board = new Board(board, 4, Counter.O);
  board = new Board(board, 4, Counter.X);
  board = new Board(board, 4, Counter.X);
  board = new Board(board, 5, Counter.O);
  board = new Board(board, 5, Counter.X);
  board = new Board(board, 5, Counter.X);
  board = new Board(board, 5, Counter.O);
  board = new Board(board, 5, Counter.X);
  board = new Board(board, 6, Counter.O);
  board = new Board(board, 6, Counter.O);
  board = new Board(board, 7, Counter.O);
  board = new Board(board, 8, Counter.X);
  board = new Board(board, 5, Counter.O);

  printBoard(board);

  const aiPlayer = new TylerTheConnector(Counter.X);
  const chosenColumn = aiPlayer.makeMove(board);

  const newBoard = new Board(board, chosenColumn, Counter.X);
  console.log("Board after AI move:");
  printBoard(newBoard);
  console.log(
    chosenColumn === 6
      ? "✅ PASS: AI chose to win!"
      : "❌ FAIL: AI chose to block the opponent's winning move!",
  );
}

// Run all tests
// testScoreDirectionThreeGap();
// testScoreDirectionTwoGap();
// testIsGameOver();
testOpponentAboutToWinInColumn1();
testImAboutToWinInToo();
// shouldReturnMove();

// simulateGame();

// to run tests: npx tsx .\src\components\connectfour\test.ts
