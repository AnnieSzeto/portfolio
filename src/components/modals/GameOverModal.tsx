// import { sanitizeHtml } from "@utils/index";
import { GameOver } from "@components/wordle/types";


interface GameOverModalProps {
    data: {
        type: GameOver
        message: string
    }
}

const GameOverModal: React.FC<GameOverModalProps> = ({ data }) => {
    return (
        <div
            id="wordle-modal-content"
            className="mx-4 md:mx-6 flex flex-col gap-6 md:w-80 min-h-50 flex flex-col items-center justify-center cursor-auto"
            role="dialog"
            aria-modal={true}
        >
            <h2 className="text-md font-bold uppercase sticky top-0 pt-4 z-1">
                {data.type === GameOver.WIN ? 'Congratulations! :D' : 'Game Over! :('}
            </h2>
            {data.message}
        </div>
    );
};




export default GameOverModal