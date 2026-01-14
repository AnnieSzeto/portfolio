// import { sanitizeHtml } from "@utils/index";
import React, { useEffect, useState } from "react";

interface WordleGameOverModalProps {
    data: {
        message: string
        tab: string
    }
}

interface modalText {
    delivery: topics
    returns: topics
}

interface topics {
    title?: string,
    subtopics?: Record<string, subtopics>
}

interface subtopics {
    title?: string
    description?: string
    subtitle?: string
    note?: string
    subsection?: Record<string, {
        title?: string
        description?: string
    }>
}

const WordleGameOverModal: React.FC<WordleGameOverModalProps> = ({data}) => {

    console.log(data)
    return (
        <div
            id="wordle-gameover-modal"
            className="my-6 max-w-220 w-full min-w-100 min-h-100 flex flex-col gap-1"
            role="dialog"
            aria-modal={true}
        >
            {data.message}
        </div>
    )

}

export default WordleGameOverModal