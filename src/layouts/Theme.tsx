import React, { useEffect, useState } from "react";
import Icon from "../utils/Icon";

const Theme: React.FC = () => {
    const [dark, setDark] = useState<boolean>(false);

    useEffect(() => {
        const isDark =
            localStorage.getItem("theme") === "dark" ||
            (!localStorage.getItem("theme") &&
                window.matchMedia("(prefers-color-scheme: dark)").matches);
        setDark(isDark);
    }, []);

    const toggleTheme = () => {
        const newDark = !dark;
        setDark(newDark);
        localStorage.setItem("theme", newDark ? "dark" : "light");
        document.documentElement.classList.toggle("dark", newDark);
    };

    return (
        <label htmlFor="theme" className="cursor-pointer">
            <span className="sr-only">Toggle Theme</span>
            <input
                className="sr-only"
                type="checkbox"
                id="theme"
                checked={dark}
                onChange={toggleTheme}
            />
            <Icon icon="sun-moon" />
        </label>
    );
};

export default Theme;
