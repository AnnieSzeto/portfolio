import { createPortal } from "react-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "@utils/Icon";

interface CustomSelectProps {
  id?: string;
  onSelect: (value: string) => void;
  value: string;
  className?: string;
  options: any[];
  inDialog?: boolean;
  [key: string]: any; //restProps
}

export const CustomSelect: React.FC<CustomSelectProps> = ({
  id,
  onSelect,
  value,
  className,
  options,
  inDialog,
  children,
  ...restProps
}) => {
  const buttonRef = useRef<HTMLButtonElement>(null);

  const autocompleteRef = useRef(null);
  const [activeDescendantIndex, setActiveDescendantIndex] =
    useState<number>(-1);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  useEffect(() => {
    setActiveDescendantIndex(-1);
  }, [options]);

  const handleKeyNavigation = useCallback(
    (event: React.KeyboardEvent) => {
      if (!options.length) return;

      switch (event.key) {
        case "ArrowDown":
          event.preventDefault();
          setActiveDescendantIndex((prev) =>
            prev < options.length - 1 ? prev + 1 : 0,
          );
          break;

        case "ArrowUp":
          event.preventDefault();
          setActiveDescendantIndex((prev) =>
            prev > 0 ? prev - 1 : options.length - 1,
          );
          break;

        case "Enter":
          event.preventDefault();
          event.stopPropagation();
          if (
            activeDescendantIndex >= 0 &&
            activeDescendantIndex < options.length
          ) {
            handleAutoCompleteClick(
              options[activeDescendantIndex]?.description,
            );
          } else {
            handleSearchSubmit();
          }
          break;

        case "Escape":
          event.preventDefault();
          setIsExpanded(false);
          break;

        case "Tab":
          setIsExpanded(false);
          break;
      }

      //   const getOptionId = (index: number) => `store-search-option-${index}`;
    },
    [options, activeDescendantIndex],
  );

  return (
    <div
      {...restProps}
      className={`mt-2 mb-8 border border-red-500 relative overflow-visible ${className}`}
    >
      <button
        role="combobox"
        ref={buttonRef}
        aria-expanded={isExpanded}
        aria-haspopup="listbox"
        aria-controls="listbox-id"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full h-10 border flex justify-between items-center"
      >
        {value}
        <Icon
          icon="caret-down"
          class={`h-6 w-6 ${isExpanded ? "rotate-180" : ""}`}
        />
      </button>
      {isExpanded && (
        <ul
          ref={autocompleteRef}
          role="listbox"
          id="listbox-id"
          className="w-full absolute z-[9999] bg-neutral"
        >
          {options.map((child, index) => {
            // const optionId = getOptionId(index);
            const isActive = index === activeDescendantIndex;
            return (
              <li
                //   id={optionId}
                role="option"
                aria-selected={isActive}
                onClick={(e) => onSelect(child.code)}
                key={child?.place_id || index}
                className={`p-2 hover:bg-lighter2 hover:border-primary cursor-pointer ${isActive && "bg-neutral-300 border-primary"}`}
              >
                {child.name}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default CustomSelect;
