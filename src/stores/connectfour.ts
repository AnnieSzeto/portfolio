import { persistentMap } from '@nanostores/persistent';

const initialScore = {
	player: '0',
	bot: '0'
};

export const score = persistentMap('connectfour:', initialScore);
