import { useEffect, useRef, useState } from 'react';
import Icon from '@utils/Icon';
import { useI18n } from 'src/hooks/usei18n';

interface GameOfLifeProps {
  className: string;
  i18n: (callback: () => string, ...params: any[]) => string;
	lang: any;
}

const ROWS = 165;
const COLS = 300;
const CELL_SIZE = 2;
const DELAY_MS = 20;

// Puffer train pattern
const PATTERN: number[][] = [
	[29, 27],
	[30, 27],
	[30, 31, 15],
	[32, 18, 17, 16, 15],
	[33, 32, 31, 30, 18, 17],
	[34, 29, 20],
	[20, 19, 18, 17, 34, 31],
	[34, 31, 21],
	[33, 22, 21, 20, 17],
	[32, 31, 30, 29, 27, 21, 20, 19],
	[31, 27, 20],
	[30, 19, 18, 17, 15],
	[30, 28, 19, 16, 15],
	[18, 17, 16],
	[31, 30, 29, 16],
	[31, 30, 18],
	[31, 30, 29, 18, 16],
	[19],
	[30, 28, 18, 16],
	[30, 18],
	[31, 27, 16],
	[32, 31, 30, 29, 27, 18, 17, 16],
	[33, 19, 16, 15],
	[34, 31, 19, 18, 17, 15],
	[34, 31, 20],
	[34, 29, 21, 20, 19],
	[33, 32, 31, 30, 22, 21, 20, 17],
	[32, 21],
	[31, 30, 20, 19, 18, 17],
	[34, 30, 27, 20],
	[37, 36, 35, 34, 29, 27, 18, 17],
	[37, 36, 18, 17, 16, 15],
	[39, 27, 25, 24, 15],
	[39, 38, 37, 36, 27, 15, 13],
	[40, 27, 26, 24, 13],
	[41, 40, 39, 36, 24, 15, 14, 11],
	[40, 39, 38, 22, 14, 13, 12],
	[39, 22, 12, 10],
	[38, 37, 36, 34, 22, 21, 19, 17, 10],
	[38, 35, 34, 19, 16, 10, 9],
	[37, 36, 35, 18, 10, 9],
	[35, 17, 14, 13, 10, 9],
	[37, 16, 15, 14, 13, 10, 9],
	[37, 35, 10, 9],
	[38, 16, 15, 14, 13, 10, 9],
	[38, 34, 32, 30, 23, 21, 17, 14, 13, 10, 9],
	[37, 34, 32, 31, 29, 26, 25, 24, 23, 21, 18, 10, 9],
	[37, 35, 30, 29, 26, 25, 21, 18, 10, 9],
	[29, 28, 24, 23, 17, 14, 13, 10, 9],
	[38, 37, 36, 28, 27, 26, 25, 23, 21, 16, 15, 14, 13, 10, 9],
	[38, 37, 21, 10, 9],
	[38, 37, 36, 28, 27, 26, 25, 23, 21, 16, 15, 14, 13, 10, 9],
	[29, 28, 24, 23, 17, 14, 13, 10, 9],
	[37, 35, 30, 29, 26, 25, 21, 18, 10, 9],
	[37, 34, 32, 31, 29, 26, 25, 24, 23, 21, 18, 10, 9],
	[38, 34, 32, 30, 23, 21, 17, 14, 13, 10, 9],
	[38, 16, 15, 14, 13, 10, 9],
	[37, 35, 10, 9],
	[37, 16, 15, 14, 13, 10, 9],
	[35, 17, 14, 13, 10, 9],
	[37, 36, 35, 18, 10, 9],
	[38, 35, 34, 18, 14, 13, 10, 9],
	[38, 37, 36, 34, 19, 17, 16, 15, 14, 13, 10, 9],
	[39, 20, 19, 18, 10, 9],
	[40, 39, 38, 19, 17, 16, 15, 14, 13, 10, 9],
	[41, 40, 39, 36, 18, 14, 13, 10, 9],
	[40, 18, 10, 9],
	[39, 38, 37, 36, 17, 14, 13, 10, 9],
	[39, 16, 15, 14, 13, 10, 9],
	[37, 36, 10, 9],
	[37, 36, 35, 34, 16, 15, 14, 13, 10, 9],
	[34, 17, 14, 13, 10, 9],
	[18, 10, 9],
	[18, 14, 13, 10, 9],
	[19, 17, 16, 15, 14, 13, 10, 9],
	[34, 20, 19, 18, 10, 9],
	[37, 36, 35, 34, 19, 17, 16, 15, 14, 13, 10, 9],
	[37, 36, 18, 14, 13, 10, 9],
	[39, 18, 10, 9],
	[39, 38, 37, 36, 17, 14, 13, 10, 9],
	[40, 16, 15, 14, 13, 10, 9],
	[41, 40, 39, 36, 10, 9],
	[40, 39, 38, 16, 15, 14, 13, 10, 9],
	[39, 17, 14, 13, 10, 9],
	[38, 37, 36, 34, 18, 10, 9],
	[38, 35, 34, 18, 14, 13, 10, 9],
	[37, 36, 35, 19, 17, 16, 15, 14, 13, 10, 9],
	[35, 20, 19, 18, 10, 9],
	[37, 19, 17, 16, 15, 14, 13, 10, 9],
	[37, 35, 18, 14, 13, 10, 9],
	[38, 18, 10, 9],
	[38, 34, 32, 30, 23, 21, 17, 14, 13, 10, 9],
	[37, 34, 32, 31, 29, 26, 25, 24, 23, 21, 16, 15, 14, 13, 10, 9],
	[37, 35, 30, 29, 26, 25, 21, 10, 9],
	[29, 28, 24, 23, 16, 15, 14, 13, 10, 9],
	[38, 37, 36, 28, 27, 26, 25, 23, 21, 17, 14, 13, 10, 9],
	[38, 37, 21, 18, 10, 9],
	[38, 37, 36, 28, 27, 26, 25, 23, 21, 18, 10, 9],
	[29, 28, 24, 23, 17, 14, 13, 10, 9],
	[37, 35, 30, 29, 26, 25, 21, 16, 15, 14, 13, 10, 9],
	[37, 34, 32, 31, 29, 26, 25, 24, 23, 21, 10, 9],
	[38, 34, 32, 30, 23, 21, 16, 15, 14, 13, 10, 9],
	[38, 17, 14, 13, 10, 9],
	[37, 35, 18, 10, 9],
	[37, 18, 14, 13, 10, 9],
	[35, 19, 17, 16, 15, 14, 13, 10, 9],
	[37, 36, 35, 20, 19, 18, 10, 9],
	[38, 35, 34, 19, 17, 16, 15, 14, 13, 10, 9],
	[38, 37, 36, 34, 18, 14, 13, 10, 9],
	[39, 18, 10, 9],
	[40, 39, 38, 17, 14, 13, 10, 9],
	[41, 40, 39, 36, 16, 15, 14, 13, 10, 9],
	[40, 10, 9],
	[39, 38, 37, 36, 16, 15, 14, 13, 10, 9],
	[39, 17, 14, 13, 10, 9],
	[37, 36, 18, 10, 9],
	[37, 36, 35, 34, 19, 16, 10, 9],
	[34, 22, 21, 19, 17, 10],
	[22, 12, 10],
	[22, 14, 13, 12],
	[24, 15, 14, 11],
	[27, 26, 24, 13],
	[27, 15, 13],
	[27, 25, 24, 15],
	[18, 17, 16, 15],
	[29, 27, 18, 17],
	[30, 27, 20],
	[31, 30, 20, 19, 18, 17],
	[32, 21],
	[33, 32, 31, 30, 22, 21, 20, 17],
	[34, 29, 21, 20, 19],
	[34, 31, 20],
	[34, 31, 19, 18, 17, 15],
	[33, 19, 16, 15],
	[32, 31, 30, 29, 27, 18, 17, 16],
	[31, 27, 16],
	[30, 18],
	[30, 28, 18, 16],
	[19],
	[31, 30, 29, 18, 16],
	[31, 30, 18],
	[31, 30, 29, 16],
	[18, 17, 16],
	[30, 28, 19, 16, 15],
	[30, 19, 18, 17, 15],
	[31, 27, 20],
	[32, 31, 30, 29, 27, 21, 20, 19],
	[33, 22, 21, 20, 17],
	[34, 31, 21],
	[20, 19, 18, 17, 34, 31],
	[34, 29, 20],
	[33, 32, 31, 30, 18, 17],
	[32, 18, 17, 16, 15],
	[30, 31, 15],
	[30, 27],
	[29, 27],
];

const createInitialGrid = (): number[][] => {
	const grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));

	PATTERN.forEach((cols, index) => {
		cols.forEach(col => {
			grid[5 + index][col] = 1;
		});
	});

	return grid;
};

export const GameOfLife: React.FC<GameOfLifeProps> = ({ className, i18n: serverI18n, lang: serverLang }) => {
  const { i18n, lang } = useI18n(serverI18n, serverLang);
  
  const [running, setRunning] = useState(false);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const workerRef = useRef<Worker | null>(null);
	const gridRef = useRef<number[][]>(createInitialGrid());
	const runningRef = useRef(running);
	const mouseDownRef = useRef(false);

	runningRef.current = running;

	const drawGrid = (grid: number[][]) => {
    const canvas = canvasRef.current;
		if (!canvas) return;

		const context = canvas.getContext('2d', { alpha: false });
		if (!context) return;

		const styles = getComputedStyle(canvas);
		const deadColor = styles.getPropertyValue('--color-neutral').trim() || '#000000';
		const aliveColor = styles.getPropertyValue('--color-text').trim() || '#ffffff';

		context.fillStyle = deadColor;
		context.fillRect(0, 0, canvas.width, canvas.height);

		context.fillStyle = aliveColor;
		for (let i = 0; i < ROWS; i++) {
			for (let j = 0; j < COLS; j++) {
				if (grid[i][j]) {
					context.fillRect(j * CELL_SIZE, i * CELL_SIZE, CELL_SIZE, CELL_SIZE);
				}
			}
		}
	};

	const drawCell = (clientX: number, clientY: number) => {
		const canvas = canvasRef.current;
		if (!canvas) return;

		const rect = canvas.getBoundingClientRect();

		const scaleX = canvas.width / rect.width;
		const scaleY = canvas.height / rect.height;

		const x = (clientX - rect.left) * scaleX;
		const y = (clientY - rect.top) * scaleY;

		const col = Math.floor(x / CELL_SIZE);
		const row = Math.floor(y / CELL_SIZE);

		if (row >= 0 && row < ROWS && col >= 0 && col < COLS) {
			const newGrid = gridRef.current.map(r => [...r]);
			newGrid[row][col] = 1;
			newGrid[row+1][col+1] = 1;
			gridRef.current = newGrid;
			drawGrid(gridRef.current);
		}
	};

	const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
		if (!mouseDownRef.current) return;
		drawCell(e.clientX, e.clientY);
	};

	const runSimulation = () => {
		if (!runningRef.current || !workerRef.current) return;
		workerRef.current.postMessage({ grid: gridRef.current });
	};

	const toggleRunning = () => {
		setRunning(!running);
		if (!running) {
			runningRef.current = true;
			runSimulation();
		}
	};

	const resetGrid = () => {
		runningRef.current = false;
		setRunning(false);
    gridRef.current = createInitialGrid();
    drawGrid(gridRef.current);
	
	};

	useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

		const handleMouseUp = () => (mouseDownRef.current = false);

    const preventTouch = (e: TouchEvent) => {
      e.preventDefault();
      if (e.touches.length > 0) {
        drawCell(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    document.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('touchmove', preventTouch, { passive: false });

    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('touchmove', preventTouch);
    };
	}, []);

	useEffect(() => {
		workerRef.current = new Worker(new URL('./gameoflife.worker.ts', import.meta.url), {
			type: 'module'
		});

		workerRef.current.onmessage = (e: MessageEvent) => {
			if (!runningRef.current) return;

			const { grid } = e.data;
			gridRef.current = grid;
			drawGrid(grid);

			setTimeout(runSimulation, DELAY_MS);
		};

		drawGrid(gridRef.current);

		return () => workerRef.current?.terminate();
	}, []);

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;

		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting && !runningRef.current) {
					setRunning(true);
					runningRef.current = true;
					runSimulation();
				}
			},
			{ threshold: 0.5 }
		);

		observer.observe(canvas);

		return () => observer.disconnect();
	}, []);

	return (
		<div className={`gameoflife relative flex flex-col gap-1 overflow-hidden ${className}`}>
      <p className='text-sm text-left text-blue'>{i18n(() => lang.components.conways.instructions)}</p>
			<div className="absolute top-7 right-2 flex gap-2 mb-2">
				<button onClick={toggleRunning} className="opacity-50 hover:opacity-100 active:opacity-100 cursor-pointer overflow-hidden">
					<Icon icon={running? 'pause' : 'play'} className="h-6 w-6 pointer-events-none" />
				</button>
				<button onClick={resetGrid} className="opacity-50 hover:opacity-100 active:opacity-100 cursor-pointer overflow-hidden">
					<Icon icon="reload" className="h-8 w-8 pointer-events-none stroke-50" />
				</button>
			</div>
			<canvas
      	className='cursor-crosshair block image-rendering: pixelated;'
				ref={canvasRef}
				width={COLS * CELL_SIZE}
				height={ROWS * CELL_SIZE}
				style={{ minWidth: COLS * CELL_SIZE, minHeight: ROWS * CELL_SIZE, imageRendering: 'pixelated' }}
				onMouseDown={() => (mouseDownRef.current = true)}
				onMouseMove={handleCanvasMouseMove}
			/>
      <p className='text-sm text-left text-blue'>{i18n(() => lang.components.conways.source.text)} <a className='underline' href={lang.components.conways.source.url}>
          {i18n(() => lang.components.conways.source.anchortext)}
          <Icon icon="open" className="h-4 w-4 inline-block"/>
        </a>
      </p>
		</div>
	);
};

export default GameOfLife;
