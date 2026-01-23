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
      className="mx-4 md:mx-6 flex flex-col gap-6 md:w-80 min-h-50 flex flex-col items-center justify-center cursor-auto"
      role="dialog"
      aria-modal={true}
    >
      <h2 className="text-md font-bold uppercase sticky top-0 pt-4 z-1">
        Confirm
      </h2>
      {data.message}
      <div className="flex gap-8 pb-4">
        <button className="cursor-pointer border-2 border-success bg-success text-white p-2 px-4 rounded-full" onClick={data.onConfirm}>Confirm</button>
        <button className="cursor-pointer border-2 border-error text-error p-2 px-4 rounded-full" onClick={data.onCancel}>Cancel</button>
      </div>
    </div>
  );
};

export default ConfirmModal;
