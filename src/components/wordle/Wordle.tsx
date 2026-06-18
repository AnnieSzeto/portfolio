import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '@nanostores/react';

import { useI18n } from 'src/hooks/usei18n';
import Icon from '@utils/Icon';
import { wordle, resetWordOfTheDay, focusOnInput } from '@stores/wordle';
import type { GameOver } from '@components/gameTypes';

import WordleLine from './WordleLine';
import WordleKeyboard from './WordleKeyboard';
import type { WordleProps, wordleRows } from './types';
import './wordle.css';

const WordleNotification: React.FC = () => {
	const { message, messageTimeStamp } = useStore(wordle);

	return (
		<span key={messageTimeStamp} className="fade text-error">
			{message}
		</span>
	);
};

const Wordle: React.FC<WordleProps> = ({ i18n: serverI18n, lang: serverLang }) => {
	const { i18n, lang } = useI18n(serverI18n, serverLang);

	const [isClient, setIsClient] = useState(false);
	const { resetTimeStamp } = useStore(wordle);
	const [showKeyboard, setShowKeyboard] = useState(false);
	const keyboardRef = useRef<HTMLDivElement>(null);
	const pendingModalRef = useRef<{ type: GameOver; message: string } | null>(null);

	useEffect(() => {
		console.log('Word of the day', wordle.get().wordOfTheDay);
		setIsClient(true);
		focusOnInput();
	}, []);

	const rows = [0, 1, 2, 3, 4, 5];

	useEffect(() => {
		if (!keyboardRef.current) return;
		if (showKeyboard) {
			keyboardRef.current.style.translate = '0 0';
		} else {
			keyboardRef.current.style.translate = '';
		}
	}, [showKeyboard]);

	return (
		<div
			className="wordle bg-neutral shadow-shadow flex w-full flex-col items-center gap-2 rounded-t-md py-20 sm:gap-4 sm:p-10"
			onClick={focusOnInput}
		>
			<h2 className="text-4xl font-bold">
				<span>{i18n(() => lang.components.wordle.title)}</span>
			</h2>
			<button
				className="hover:bg-neutral-opposite active:bg-neutral-opposite flex cursor-pointer items-center gap-2 rounded-full p-2"
				onClick={resetWordOfTheDay}
			>
				<Icon icon="reload" className="h-8 w-8" strokeWidth="40" />
				<span className="pr-2">{i18n(() => lang.components.wordle.reset)}</span>
			</button>

			<div
				key={resetTimeStamp}
				className="wordle-grid relative flex flex-col items-center justify-center gap-1"
			>
				{rows.map((row, index) => (
					<WordleLine modalRef={pendingModalRef} key={index} row={index as wordleRows} />
				))}
				{!isClient && <Icon icon="spinner" class="text-faded absolute h-15 w-15 animate-spin" />}
			</div>
			<div className="h-8">{isClient && <WordleNotification />}</div>
			<button
				className="hover:bg-neutral-opposite active:bg-neutral-opposite flex cursor-pointer items-center gap-3 rounded-full p-2 px-4"
				onClick={() => setShowKeyboard(!showKeyboard)}
			>
				<Icon icon="keyboard" className="h-8 w-8" />
				{i18n(() => lang.components.wordle.keyboard)}
			</button>
			{isClient && (
				<WordleKeyboard
					i18n={i18n}
					lang={lang}
					modalRef={pendingModalRef}
					keyboardRef={keyboardRef}
					closeKeyboard={setShowKeyboard}
				/>
			)}
		</div>
	);
};

export default Wordle;
