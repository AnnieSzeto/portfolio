import React, { useEffect } from 'react'
import { useStore } from '@nanostores/react';
import { wordle, resetWordOfTheDay, guessWord, validateWord } from 'src/stores/wordle';
import WordleLine from './WordleLine';
import './wordle.css'


const Wordle: React.FC = () => {
  const {wordOfTheDay, guessWord} = useStore(wordle);  

  wordle.setKey('guessWord', 'SHUSH')

  return (
    <div className='wordle border mx-auto flex flex-col'>
      Mini-Wordle :D

      <p>WOTD: {wordOfTheDay}</p>
      <p>GUESS: {guessWord}</p>

      <WordleLine />

      <button className='border active:bg-white' onClick={resetWordOfTheDay} >reset word here!</button>
      <button className='border active:bg-white' onClick={validateWord} >validate word here!</button>
    </div>
  )
}

export default Wordle;
