import Icon from "@utils/Icon";

interface CheckBoxProps {
  displayName: string;
  id: string;
  value?: string;
  checked?: boolean;
  leftLabel?: boolean;
  onChange?: (e:any) => void;
}
export const Checkbox: React.FC<CheckBoxProps> = ({
  displayName,
  id,
  value,
  checked,
  leftLabel,
  onChange,
}) => {
  return (
    <div className="w-fit group my-[-15px] relative p-2 box-border flex items-center gap-3">
      <div className="relative flex items-center">
        <input
          type="checkbox"
          id={`checkbox-${id}`}
          className="appearance-none border-2 border-neutral-300 h-6 w-6 checked:bg-radial from-cyan-300 from-40% to-sky-400 checked:border-sky-400 cursor-pointer"
          value={value}
          checked={checked}
          onChange={onChange}
        />
        <Icon
          icon="tick"
          class="group-has-checked:block absolute hidden pointer-events-none"
        />
      </div>
      <label
        htmlFor={`checkbox-${id}`}
        className={`${leftLabel && "order-first"}`}
      >
        {displayName}
      </label>
    </div>
  );
};

export default Checkbox;
