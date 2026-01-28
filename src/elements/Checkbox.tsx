import Icon from '@utils/Icon';

interface CheckBoxProps {
	displayName: string;
	id: string;
	value?: string;
	checked?: boolean;
	leftLabel?: boolean;
	onChange?: (e: any) => void;
}
export const Checkbox: React.FC<CheckBoxProps> = ({
	displayName,
	id,
	value,
	checked,
	leftLabel,
	onChange
}) => {
	return (
		<div className="group relative box-border flex w-fit items-center gap-3 p-2">
			<div className="relative flex items-center">
				<input
					type="checkbox"
					id={`checkbox-${id}`}
					className="h-6 w-6 cursor-pointer appearance-none border-2 border-neutral-300 from-cyan-300 from-40% to-sky-400 checked:border-sky-400 checked:bg-radial"
					value={value}
					checked={checked}
					onChange={onChange}
				/>
				<Icon icon="tick" class="pointer-events-none absolute hidden group-has-checked:block" />
			</div>
			<label htmlFor={`checkbox-${id}`} className={`${leftLabel && 'order-first'}`}>
				{displayName}
			</label>
		</div>
	);
};

export default Checkbox;
