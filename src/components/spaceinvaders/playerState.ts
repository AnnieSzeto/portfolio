import type { TrackedKey } from './input';
import type Player from './player';

enum STATES {
	FORWARD = 0,
	LEFT = 1,
	RIGHT = 2,
	LEFTDRIFT = 3,
	RIGHTDRIFT = 4
}

export abstract class State {
	constructor(public state: STATES) {}
	abstract enter(): void;
	abstract handleInput(input: Set<TrackedKey>): void;
}

export class Forward extends State {
	constructor(public player: Player) {
		super(STATES.FORWARD);
	}
	enter() {
		this.player.loopFrames = true;
		this.player.frameX = 0;
		this.player.maxFrame = 3;
		this.player.frameY = 0;
	}
	handleInput(input: Set<TrackedKey>) {
		if (input.has('ArrowRight')) {
			this.player.setState(STATES.RIGHT);
		} else if (input.has('ArrowLeft')) {
			this.player.setState(STATES.LEFT);
		}
	}
}
export class Left extends State {
	constructor(public player: Player) {
		super(STATES.LEFT);
	}
	enter() {
		this.player.loopFrames = true;
		this.player.frameX = 0;
		this.player.maxFrame = 3;
		this.player.frameY = 2;
	}
	handleInput(input: Set<TrackedKey>): void {
		if (input.has('ArrowRight')) {
			this.player.setState(STATES.RIGHT);
		} else if (!input.has('ArrowLeft')) {
			this.player.setState(STATES.LEFTDRIFT);
		}
	}
}
export class Right extends State {
	constructor(public player: Player) {
		super(STATES.RIGHT);
	}
	enter() {
		this.player.loopFrames = true;
		this.player.frameX = 0;
		this.player.maxFrame = 3;
		this.player.frameY = 1;
	}
	handleInput(input: Set<TrackedKey>): void {
		if (input.has('ArrowLeft')) {
			this.player.setState(STATES.LEFT);
		} else if (!input.has('ArrowRight')) {
			this.player.setState(STATES.RIGHTDRIFT);
		}
	}
}
export class LeftDrift extends State {
	constructor(public player: Player) {
		super(STATES.LEFTDRIFT);
	}
	enter() {
		this.player.loopFrames = false;
		this.player.frameX = 0;
		this.player.maxFrame = 5;
		this.player.frameY = 4;
	}
	handleInput(input: Set<TrackedKey>): void {
		if (input.has('ArrowRight')) {
			this.player.setState(STATES.RIGHT);
		} else if (input.has('ArrowLeft')) {
			this.player.setState(STATES.LEFT);
		} else if (this.player.xv === 0) {
			this.player.setState(STATES.FORWARD);
		}
	}
}
export class RightDrift extends State {
	constructor(public player: Player) {
		super(STATES.RIGHTDRIFT);
	}
	enter() {
		this.player.loopFrames = false;
		this.player.frameX = 0;
		this.player.maxFrame = 5;
		this.player.frameY = 3;
	}
	handleInput(input: Set<TrackedKey>): void {
		if (input.has('ArrowRight')) {
			this.player.setState(STATES.RIGHT);
		} else if (input.has('ArrowLeft')) {
			this.player.setState(STATES.LEFT);
		} else if (this.player.xv === 0) {
			this.player.setState(STATES.FORWARD);
		}
	}
}
