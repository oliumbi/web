import { useEffect, useState } from "react";

const STORAGE_KEY = "oliumbi-theme";

/* Dark is the default; light is an opt-in re-pointing of the same tokens.
 * The pre-paint script in __root.tsx applies the stored choice before first
 * paint; this control mirrors that attribute after hydration. */
export function ThemeToggle() {
	const [theme, setTheme] = useState<"dark" | "light">("dark");

	useEffect(() => {
		setTheme(
			document.documentElement.dataset.theme === "light" ? "light" : "dark",
		);
	}, []);

	const choose = (next: "dark" | "light") => {
		setTheme(next);
		document.documentElement.dataset.theme = next;
		try {
			localStorage.setItem(STORAGE_KEY, next);
		} catch {
			// Storage can be unavailable in private windows; the theme still applies.
		}
	};

	return (
		<fieldset className="theme-switch" aria-label="Theme">
			<button
				type="button"
				className="segmented-btn"
				aria-pressed={theme === "dark"}
				onClick={() => choose("dark")}
			>
				Dark
			</button>
			<button
				type="button"
				className="segmented-btn"
				aria-pressed={theme === "light"}
				onClick={() => choose("light")}
			>
				Light
			</button>
		</fieldset>
	);
}
