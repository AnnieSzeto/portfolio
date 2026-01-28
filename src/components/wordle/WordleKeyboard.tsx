import type { RefObject } from 'react';
import { useStore } from '@nanostores/react';

import Icon from '@utils/Icon';
import { focusOnInput, submitGuess, wordle, wordlekeys } from '@stores/wordle';
import { GameOver, wordleColours } from './types';

interface WordleKeyboardProps {
	modalRef: RefObject<{ type: GameOver; message: string } | null>;
	keyboardRef: RefObject<HTMLDivElement | null>;
	closeKeyboard: (val: boolean) => void;
}

const WordleKeyboard: React.FC<WordleKeyboardProps> = ({
	modalRef,
	keyboardRef,
	closeKeyboard
}) => {
	if (typeof window === 'undefined') return null;

	const keyState = useStore(wordlekeys);
	const { disableInputs } = useStore(wordle);
	const keys: string[][] = [
		['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
		['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
		['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'DELETE']
	];

	const handleType = (key: string) => {
		const guess = wordle.get().guessssWord;
		const row = wordle.get().currentRow;
		const currentLine = document.getElementById(`wordle-line-${row}`);

		if (!currentLine) return;

		switch (key) {
			case 'ENTER':
				const { status, message, error } = submitGuess();
				if (error) {
					currentLine.classList.add('shake');
				} else if (status) {
					modalRef.current = { type: status, message: message || '' };
				} else {
					focusOnInput();
				}

				break;
			case 'DELETE':
				wordle.setKey('guessssWord', guess.slice(0, -1));
				break;
			default:
				// Handle letter keys
				wordle.setKey('guessssWord', guess + key);
				focusOnInput();
				break;
		}
	};

	return (
		<div
			ref={keyboardRef}
			id="wordle-keyboard"
			className="bg-neutral fixed bottom-0 z-10 flex w-full flex-col items-center justify-center gap-1 rounded-t-xl pb-8 sm:w-min sm:min-w-100 sm:gap-2 sm:p-2 md:p-4 md:pb-12"
		>
			<button
				className="mx-2 flex cursor-pointer items-center gap-2 self-end"
				onClick={() => closeKeyboard(false)}
			>
				Close
				<Icon icon="caret-down" class="h-6 w-6" />
			</button>
			{keys.map((row, i) => (
				<div key={i} className="flex gap-1">
					{row.map((key) => (
						<button
							key={key}
							onClick={() => handleType(key)}
							disabled={disableInputs === 'true'}
							className={`${wordleColours[keyState[key]] || 'bg-lighter'} min-w-6 cursor-pointer rounded-md p-2 text-sm font-bold text-white duration-300 sm:min-w-7 sm:text-base md:min-w-8 md:text-lg`}
						>
							{key}
						</button>
					))}
				</div>
			))}
		</div>
	);
};

export default WordleKeyboard;
