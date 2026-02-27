// Game of Life simulation worker
const ROWS = 165;
const COLS = 300;

const countNeighbors = (grid: number[][], row: number, col: number): number => {
	let count = 0;
	for (let i = -1; i <= 1; i++) {
		for (let j = -1; j <= 1; j++) {
			if (i === 0 && j === 0) continue;
			const newRow = row + i;
			const newCol = col + j;
			if (newRow >= 0 && newRow < ROWS && newCol >= 0 && newCol < COLS) {
				count += grid[newRow][newCol];
			}
		}
	}
	return count;
};

const simulate = (grid: number[][]): number[][] => {
	const nextGrid = Array.from({ length: ROWS }, () => new Array(COLS).fill(0));

	for (let i = 0; i < ROWS; i++) {
		for (let j = 0; j < COLS; j++) {
			const neighbors = countNeighbors(grid, i, j);
			if (grid[i][j]) {
				nextGrid[i][j] = neighbors === 2 || neighbors === 3 ? 1 : 0;
			} else {
				nextGrid[i][j] = neighbors === 3 ? 1 : 0;
			}
		}
	}

	return nextGrid;
};

self.onmessage = (e: MessageEvent) => {
	const { grid } = e.data;
	const nextGrid = simulate(grid);
	self.postMessage({ grid: nextGrid });
};
