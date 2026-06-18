const TRACKED_KEYS = ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', ' '] as const;
export type TrackedKey = (typeof TRACKED_KEYS)[number];

const isTracked = (key: string): key is TrackedKey => TRACKED_KEYS.includes(key as TrackedKey);

export default class InputHandler {
	keys = new Set<TrackedKey>();

	constructor(wrapperDiv: HTMLElement) {
		wrapperDiv.addEventListener('keydown', (e) => {
			if (!isTracked(e.key)) return;
			e.preventDefault();
			this.keys.add(e.key);
		});

		wrapperDiv.addEventListener('keyup', (e) => {
			this.keys.delete(e.key as TrackedKey);
		});
	}
}
