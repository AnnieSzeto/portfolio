import type { TrackedKey } from './input';
import { Laser } from './laser';
import { Forward, Left, LeftDrift, Right, RightDrift, type State } from './playerState';
import type { SpaceInvaders } from './spaceinvaders';

export default class Player {
	sw = 100;
	sh = 100;
	width = 50;
	height = 50;
	x: number;
	y: number;
	image: HTMLImageElement;
	frameX = 0;
	frameY = 0;
	maxFrame = 3;
	loopFrames = true;
	fps = 20;
	frameInterval = 1000 / this.fps;
	frameTimer = 0;
	xv = 0;
	yv = 0;
	weight = 1;
	maxSpeed = 3;
	states: State[];
	currentState: State;
	laserTimer = 0;
	laserInterval = 300;
	healthPts = 5;

	constructor(public game: SpaceInvaders) {
		this.game = game;
		this.x = this.game.width / 2 - this.width / 2;
		this.y = this.game.height - this.height * 1.5;
		this.image = document.getElementById('spaceinv-player') as HTMLImageElement;
		this.states = [
			new Forward(this),
			new Left(this),
			new Right(this),
			new LeftDrift(this),
			new RightDrift(this)
		];
		this.currentState = this.states[0];
		this.currentState.enter();
	}

	update(input: Set<TrackedKey>, deltaTime: number) {
		this.checkCollision();
		this.handleMovement(input);
		this.clampToBounds();

		this.currentState.handleInput(input);

		// shoot laser
		this.laserTimer += deltaTime;
		if (input.has(' ') && this.laserTimer > this.laserInterval) {
			this.game.lasers.push(new Laser(this.game, this));
			this.laserTimer = 0;
		}

		this.spriteAnimation(deltaTime);
	}

	private handleMovement(input: Set<TrackedKey>) {
		// horizontal
		if (input.has('ArrowRight')) this.xv = this.maxSpeed;
		else if (input.has('ArrowLeft')) this.xv = -this.maxSpeed;
		else {
			this.xv *= 0.95;
			if (Math.abs(this.xv) < 0.05) this.xv = 0;
		}
		// vertical
		if (input.has('ArrowDown')) {
			this.yv = this.maxSpeed * 1.4;
			this.game.speed = 0.2 * this.game.maxSpeed;
		} else if (input.has('ArrowUp')) {
			this.yv = -this.maxSpeed * 1.2;
			this.game.speed = 1 * this.game.maxSpeed;
		} else {
			this.yv *= 0.95;
			this.game.speed = 0.5 * this.game.maxSpeed;
			if (Math.abs(this.yv) < 0.05) this.yv = 0;
		}
		// move player
		this.x += this.xv;
		this.y += this.yv;
	}

	private clampToBounds() {
		this.x = Math.max(0, Math.min(this.x, this.game.width - this.width));
		this.y = Math.max(0, Math.min(this.y, this.game.height - this.height));
	}

	private spriteAnimation(deltaTime: number) {
		if (this.frameTimer > this.frameInterval) {
			this.frameTimer = 0;
			if (this.frameX < this.maxFrame) this.frameX++;
			else if (this.loopFrames) this.frameX = 0;
		} else {
			this.frameTimer += deltaTime;
		}
	}

	draw(context: CanvasRenderingContext2D) {
		context.drawImage(
			this.image,
			this.frameX * this.sw,
			this.frameY * this.sh,
			this.sw,
			this.sh,
			this.x,
			this.y,
			this.width,
			this.height
		);
	}

	setState(stateIndex: number) {
		if (this.currentState?.state === stateIndex) return;
		this.currentState = this.states[stateIndex];
		this.currentState.enter();
	}

	checkCollision() {
		this.game.enemies.forEach((enemy) => {
			if (
				this.x < enemy.x + enemy.width &&
				this.x + this.width > enemy.x &&
				this.y < enemy.y + enemy.height &&
				this.y + this.height > enemy.y &&
				!enemy.hasHitPlayer
			) {
				enemy.hasHitPlayer = true;
				this.healthPts -= 1;
				if (this.healthPts <= 0) {
					this.game.gameOver = true;
				}
			} else {
			}
		});
	}
}
