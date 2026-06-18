import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useStore } from '@nanostores/react';

import { useI18n } from 'src/hooks/usei18n.ts';
import { score } from '@stores/connectfour.ts';
import Icon from '@utils/Icon.tsx';
import Checkbox from '@elements/Checkbox.tsx';
import { GameOver } from '@components/gameTypes.ts';

import { Board, GameConfig, Counter, Player } from './core.ts';
import { InvalidMoveException } from './errors.ts';
import { ConnectFourBot } from './minimax.ts';
import './connectfour.css';

interface ConnectFourUIProps {
	i18n: (callback: () => string, ...params: any[]) => string;
	lang: any;
	children?: React.ReactNode;
}

export const ConnectFourUI: React.FC<ConnectFourUIProps> = ({
	i18n: serverI18n,
	lang: serverLang,
	children
}) => {
	const { i18n, lang } = useI18n(serverI18n, serverLang);
	const connect4score = useStore(score);

	//game config
	const [playerFirst, setPlayerFirst] = useState(true);
	const [boardDimensions, setBoardDimensions] = useState({
		height: 6,
		width: 7
	});

	//set up game
	const bot = useMemo(() => new ConnectFourBot(Counter.O), []);
	const player = useMemo(() => new Player(Counter.X, 'Human'), []);

	const [board, setBoard] = useState<Board>(
		new Board(new GameConfig(boardDimensions.width, boardDimensions.height, 4))
	);
	const [currentPlayer, setCurrentPlayer] = useState<Player>(playerFirst ? player : bot);

	//game states
	const [isGameOver, setIsGameOver] = useState(false);
	const [isAIThinking, setIsAIThinking] = useState(false);
	const [showSettings, setShowSettings] = useState(false);
	const [errorMessage, setErrorMessage] = useState('');

	//bot worker for multithread
	const workerRef = useRef<Worker | null>(null);
	const boardRef = useRef<Board>(board);
	const modalRef = useRef<{ type: GameOver; message: string } | null>(null);

	const scorePlayers = (winner: 'player' | 'bot') => {
		score.setKey(winner, (Number(connect4score[winner]) + 1).toString());
	};
	const showConfirm = (message: string): Promise<boolean> => {
		return new Promise((resolve) => {
			window.components.modal.open('confirm', {
				message,
				onConfirm: () => {
					window.components.modal.close();
					resolve(true);
				},
				onCancel: () => {
					window.components.modal.close();
					resolve(false);
				}
			});
		});
	};

	const restartGame = async (surrender?: boolean) => {
		if (surrender) {
			const confirmed = await showConfirm(
				i18n(() => lang.components.connectfour.restart.confirmation)
			);
			if (!confirmed) return;
			else {
				scorePlayers('bot');
			}
		}
		setBoard(new Board(new GameConfig(boardDimensions.width, boardDimensions.height, 4)));
		setCurrentPlayer(playerFirst ? player : bot);
		setIsGameOver(false);
		setErrorMessage('');
	};

	const handleColumnClick = (column: number) => {
		if (isGameOver || currentPlayer instanceof ConnectFourBot || isAIThinking) return;

		try {
			const newBoard = new Board(board, column, player.getCounter());
			setBoard(newBoard);

			if ((bot as any).isGameOver(newBoard)) {
				setIsGameOver(true); //player won
				modalRef.current = {
					type: GameOver.WIN,
					message: "You've Won! :D"
				};
				scorePlayers('player');
			} else {
				setCurrentPlayer(bot);
			}
		} catch (e) {
			if (e instanceof InvalidMoveException && e.params) {
				setErrorMessage(i18n(() => lang.components.connectfour.errors.invalidmove, e.params || ''));
			} else if (e instanceof Error) {
				setErrorMessage(e.message);
			} else {
				setErrorMessage(String(e));
			}
		}
	};

	useEffect(() => {
		restartGame();
	}, [boardDimensions]);

	useEffect(() => {
		boardRef.current = board;
	}, [board]);

	useEffect(() => {
		workerRef.current = new Worker(new URL('./worker.ts', import.meta.url), {
			type: 'module'
		});

		workerRef.current.onmessage = (e: MessageEvent) => {
			const { column } = e.data;
			const newBoard = new Board(boardRef.current, column, bot.getCounter());
			setBoard(newBoard);

			if ((bot as any).isGameOver(newBoard)) {
				setIsGameOver(true); //bot won
				modalRef.current = {
					type: GameOver.LOSE,
					message: "You've Lost! :("
				};
				scorePlayers('bot');
			} else {
				setCurrentPlayer(player);
			}
			setIsAIThinking(false);
		};

		return () => {
			workerRef.current?.terminate();
		};
	}, [board]);

	useEffect(() => {
		if (currentPlayer instanceof ConnectFourBot && !isGameOver && !isAIThinking) {
			setIsAIThinking(true);
			const boardData = {
				config: {
					width: board.getConfig().getWidth(),
					height: board.getConfig().getHeight(),
					numInARow: board.getConfig().getNumInARow()
				},
				counterPlacements: board.getCounterPlacements()
			};

			workerRef.current?.postMessage({
				boardData: boardData,
				counter: Counter.O
			});
		}
	}, [currentPlayer, isGameOver, isAIThinking]);

	return (
		<div className="connect-four bg-neutral shadow-shadow flex w-full flex-col items-center gap-2 rounded-t-md py-20 sm:gap-4 sm:p-10">
			<h2 className="text-4xl font-bold">
				<span>{i18n(() => lang.components.connectfour.title)}</span>
			</h2>
			{children}
			<div className="bg-neutral-opposite grid w-full max-w-120 grid-cols-[auto_auto_auto] rounded-xl p-5 sm:grid-cols-3">
				<p className="ml-auto grid grid-cols-[auto_1fr] gap-2">
					<Icon icon="counter" class="text-success h-6 w-6 self-center" />
					<span className="self-center text-center text-lg">
						{i18n(() => lang.components.connectfour.p1)}
					</span>
					<span suppressHydrationWarning className="col-span-2 text-center text-3xl">
						{connect4score.player}
					</span>
				</p>
				<p className="mx-4 self-center text-center text-2xl">Vs</p>

				<p className="mr-auto grid grid-cols-[auto_1fr] gap-2">
					<Icon icon="counter" class="text-highlight h-6 w-6 self-center" />
					<span className="self-center text-center text-lg">
						{i18n(() => lang.components.connectfour.p2)}
					</span>
					<span suppressHydrationWarning className="col-span-2 text-center text-3xl">
						{connect4score.bot}
					</span>
				</p>
			</div>

			<div className="connectfour-container relative m-5 mb-4 flex max-w-full justify-center gap-2 pt-20 md:mb-10">
				{isAIThinking && (
					<span className="text-secondary absolute top-0 flex items-center gap-2">
						<Icon icon="spinner" class="h-12 w-12 animate-spin" />
						{i18n(() => lang.components.connectfour.messages.botisthinking)}
					</span>
				)}
				{board.isEmpty() && (
					<span className="text-secondary absolute top-0 flex h-12 items-center gap-2">
						{i18n(() => lang.components.connectfour.messages.instructions)}
					</span>
				)}
				{errorMessage && (
					<span key={Date.now()} className="fade text-error absolute top-0">
						{errorMessage}!
					</span>
				)}
				<div
					onAnimationEnd={() => {
						if (modalRef.current) {
							window.components.modal.open('gameover', modalRef.current);
							modalRef.current = null;
						}
					}}
					className="relative flex scale-75 transform-gpu justify-center p-5 will-change-transform sm:scale-85 md:scale-100"
				>
					{board.getCounterPlacements().map((column, col) => (
						<div
							key={col}
							className="flex flex-col-reverse"
							style={
								{
									'--button-height': `-${boardDimensions.height * 52 + 40}px`
								} as React.CSSProperties
							}
						>
							<button
								onClick={() => handleColumnClick(col)}
								disabled={isAIThinking || isGameOver}
								className="connectfour-buttons absolute z-2 mx-1.5 h-[120%] w-10 cursor-pointer disabled:cursor-auto"
							/>
							{column.map((counter, row) => (
								<div
									key={row}
									className="connectfour-cells m-1.5 flex h-10 w-10 items-center justify-center rounded-full"
								>
									{counter && <CounterComponent counter={counter} />}
								</div>
							))}
						</div>
					))}
					<div
						className="from-lighter to-glow absolute top-0 z-1 h-full w-full bg-linear-to-b"
						style={{
							maskImage: `
                ${Array.from({ length: boardDimensions.width * boardDimensions.height }, (_, i) => {
									const col = i % boardDimensions.width;
									const row = Math.floor(i / boardDimensions.width);
									const x = col * 52 + 46;
									const y = row * 52 + 46;
									return `radial-gradient(circle at ${x}px ${y}px, transparent 20px, black 20px)`;
								}).join(', ')}
              `,
							maskComposite: 'intersect'
						}}
					></div>
				</div>
				<div className="connectfour-shadow bottom-11 scale-75 sm:bottom-7 sm:scale-85 md:bottom-1 md:scale-100" />
			</div>
			<div className="flex flex-col items-center overflow-hidden rounded-3xl">
				<div className="flex w-full flex-col justify-center sm:flex-row sm:items-start sm:gap-10">
					{isGameOver ? (
						<button
							onClick={() => restartGame()}
							className="sm:mx-none hover:bg-neutral-opposite active:bg-neutral-opposite mx-auto flex cursor-pointer items-center gap-2 rounded-full p-2"
						>
							<Icon icon="reload" className="h-8 w-8" strokeWidth="40" />
							{i18n(() => lang.components.connectfour.restart.start)}
						</button>
					) : (
						<button
							onClick={() => restartGame(true)}
							className="hover:bg-neutral-opposite active:bg-neutral-opposite mx-auto flex cursor-pointer items-center gap-2 rounded-full p-2 sm:mx-0"
						>
							<Icon icon="reload" className="h-8 w-8" strokeWidth="40" />
							{i18n(() => lang.components.connectfour.restart.surrender)}
						</button>
					)}
					<button
						className={`hover:bg-neutral-opposite active:bg-neutral-opposite relative z-0 flex cursor-pointer items-center justify-center gap-2 rounded-3xl p-2 ${showSettings && "bg-neutral-opposite sm:before:bg-neutral-opposite rounded-b-none sm:pb-3 sm:before:absolute sm:before:top-0 sm:before:left-10 sm:before:z-[-1] sm:before:h-50 sm:before:w-100 sm:before:content-['']"}`}
						onClick={() => {
							setShowSettings(!showSettings);
						}}
					>
						<Icon icon="gear" class="h-8 w-8" />
						{i18n(() => lang.components.connectfour.settings.text)}
					</button>
				</div>
				{showSettings && (
					<div className="bg-neutral-opposite z-1 flex w-130 max-w-[70vw] flex-col gap-1 px-10 pb-4 sm:rounded-tl-3xl sm:p-4">
						<Checkbox
							displayName={i18n(() => lang.components.connectfour.settings.firstplayer)}
							id="connect4-turn"
							leftLabel={true}
							checked={playerFirst}
							onChange={(e) => {
								setPlayerFirst(e.target.checked);
							}}
						/>
						<div className="flex w-full flex-col justify-between gap-1 p-2 sm:flex-row sm:items-center sm:gap-3">
							<label htmlFor="connectfour-columns" className="whitespace-nowrap">
								{i18n(() => lang.components.connectfour.settings.columns)}
							</label>
							<input
								type="range"
								min="4"
								step="1"
								max="10"
								value={boardDimensions.width}
								onChange={(e) =>
									setBoardDimensions({
										...boardDimensions,
										width: parseInt(e.target.value)
									})
								}
								id="connectfour-columns"
								className="w-full sm:w-3/5"
							/>
						</div>
						<div className="flex w-full flex-col justify-between gap-1 p-2 sm:flex-row sm:items-center sm:gap-3">
							<label htmlFor="connectfour-rows" className="whitespace-nowrap">
								{i18n(() => lang.components.connectfour.settings.rows)}
							</label>
							<input
								type="range"
								min="4"
								step="1"
								max="10"
								value={boardDimensions.height}
								onChange={(e) =>
									setBoardDimensions({
										...boardDimensions,
										height: parseInt(e.target.value)
									})
								}
								id="connectfour-rows"
								className="w-full sm:w-3/5"
							/>
						</div>
					</div>
				)}
			</div>
		</div>
	);
};

export default ConnectFourUI;

const CounterComponent: React.FC<{ counter: Counter }> = ({ counter }) => {
	return (
		<div className="animate-[drop-in_0.5s_ease-in_forwards]">
			{counter === Counter.O ? (
				<Icon icon="counter" class="text-highlight h-10 w-10" />
			) : (
				<Icon icon="counter" class="text-success h-10 w-10" />
			)}
		</div>
	);
};
