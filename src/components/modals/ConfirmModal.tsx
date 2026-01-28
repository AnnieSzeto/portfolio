interface ConfirmModalProps {
	data: {
		message: string;
		onConfirm: () => void;
		onCancel: () => void;
	};
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({ data }) => {
	return (
		<div
			id="wordle-modal-content"
			className="mx-4 flex min-h-50 cursor-auto flex-col items-center justify-center gap-6 md:mx-6 md:w-80"
			role="dialog"
			aria-modal={true}
		>
			<h2 className="sticky top-0 z-1 pt-4 text-lg font-bold uppercase">Confirm</h2>
			{data.message}
			<div className="flex gap-8 pb-4">
				<button
					className="border-success bg-success cursor-pointer rounded-full border-2 p-2 px-4 text-white"
					onClick={data.onConfirm}
				>
					Confirm
				</button>
				<button
					className="border-error text-error cursor-pointer rounded-full border-2 p-2 px-4"
					onClick={data.onCancel}
				>
					Cancel
				</button>
			</div>
		</div>
	);
};

export default ConfirmModal;
