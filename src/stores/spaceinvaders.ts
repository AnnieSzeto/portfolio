import { persistentMap } from '@nanostores/persistent';

const Score = {
	highscore: '0'
};

export const score = persistentMap('spaceinvaders:', Score);
