import { ConnectFourBot } from "./minimax";
import { Board, GameConfig, Counter } from "./core";

self.onmessage = (e: MessageEvent) => {
  const { boardData, counter } = e.data;

  // Properly reconstruct the board
  const config = new GameConfig(
    boardData.config.width,
    boardData.config.height,
    boardData.config.numInARow,
  );

  const board = new Board(config);

  // Manually set the counter placements
  board.getCounterPlacements().forEach((column, colIndex) => {
    column.forEach((_, rowIndex) => {
      const counterValue = boardData.counterPlacements[colIndex][rowIndex];
      if (counterValue !== null) {
        board.getCounterPlacements()[colIndex][rowIndex] = counterValue;
      }
    });
  });

  const ai = new ConnectFourBot(counter);
  const column = ai.makeMove(board);

  self.postMessage({ column });
};
