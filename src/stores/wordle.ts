import { map } from 'nanostores';
import { persistentMap } from '@nanostores/persistent';

import { InvalidWordLengthError, WordNotFoundError } from '@components/wordle/errors';
import { grade } from '@components/wordle/types';

import raw from "./words_alpha.txt?raw";

const allwords = raw.split(/\r?\n/);
const randomIndex = Math.floor(
  Math.random() * (allwords.length - 1)
);

export const wordle = persistentMap('wordle:', {
    wordOfTheDay: allwords[randomIndex].toUpperCase(),
    guessWord: ''
});

export const resetWordOfTheDay = () => {
    const newRandomIndex = Math.floor(Math.random() * (allwords.length - 1));
    console.log('new word')
    wordle.setKey('wordOfTheDay', allwords[newRandomIndex].toUpperCase()
)};

export const guessWord = map(["","","","",""])

export const setLetter = (letter: string, index: number) => {
    const gWord = guessWord.get()
    gWord[index] = letter
    guessWord.set(gWord)
}

export const validateWord = () => {
    const { wordOfTheDay } = wordle.get()
    const gWord = guessWord.get().join('')

    if ( gWord.length !== 5 ) throw new InvalidWordLengthError(gWord.length)
    if ( !allwords.includes(gWord.toLowerCase()) ) throw new WordNotFoundError(gWord)

    const letterCounts = new Map<string, number>()
    wordOfTheDay.split('').forEach((letter, i) => {
        if (gWord[i] !== letter) {
            letterCounts.set(letter, (letterCounts.get(letter) || 0) + 1)
        }
    })

    return gWord.split('').reduce((acc, letter, index) => {
        if (letter === wordOfTheDay[index]) {
            acc[index] = grade.CORRECT
        } else if (letterCounts.get(letter)! > 0) {
            letterCounts.set(letter, letterCounts.get(letter)! - 1)
            acc[index] = grade.CLOSE
        } else {
            acc[index] = grade.INCORRECT
        }
        return acc
    }, {} as Record<number, grade>)
}