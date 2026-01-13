import { useState } from "react"
import WordleBox from "./WordleBox"

interface WordleLineProps {
    row: number;
}

const WordleLine: React.FC<WordleLineProps> = ({ row }) => {

    const letters = [0,1,2,3,4]

    return (
        <div className="flex gap-2">
            {letters.map((letter, index) => 
                <WordleBox index={index} row={row}/>
            )}
        </div>
    )
}

export default WordleLine