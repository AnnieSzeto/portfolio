// import { sanitizeHtml } from "@utils/index";
import { GameOver } from '@components/gameTypes';

interface GameOverModalProps {
	data: {
		type: GameOver;
		message: string;
	};
}

const GameOverModal: React.FC<GameOverModalProps> = ({ data }) => {
	return (
		<div
			id="wordle-modal-content"
			className="mx-4 flex min-h-50 cursor-auto flex-col items-center justify-center gap-6 md:mx-6 md:w-80"
			role="dialog"
			aria-modal={true}
		>
			<h2 className="sticky top-0 z-1 pt-4 text-lg font-bold uppercase">
				{data.type === GameOver.WIN
					? 'Congratulations! :D'
					: data.type === GameOver.LOSE
						? 'Game Over! :('
						: 'Game Over'}
			</h2>
			{data.message}
		</div>
	);
};

export default GameOverModal;
