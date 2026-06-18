import type { SpaceInvaders } from './spaceinvaders';

export abstract class Enemy {
	abstract sw: number;
	abstract sh: number;
	abstract x: number;
	abstract speedX: number;
	abstract y: number;
	abstract speedY: number;
	abstract maxFrame: number;
	abstract image: HTMLImageElement;
	abstract width: number;
	abstract height: number;

	frameX = 0;
	frameY = 0;
	fps = 20;
	frameInterval = 1000 / this.fps;
	frameTimer = 0;
	healthPts = 3;
	markfordeletion = false;
	hasHitPlayer = false;

	constructor(public game: SpaceInvaders) {}

	update(deltaTime: number) {
		this.x += this.speedX;
		this.y += this.speedY + this.game.speed;

		this.spriteAnimation(deltaTime);

		if (this.y > this.game.height) this.markfordeletion = true;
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

	private spriteAnimation(deltaTime: number) {
		if (this.frameTimer > this.frameInterval) {
			this.frameTimer = 0;
			if (this.frameX < this.maxFrame) this.frameX++;
			else this.frameX = 0;
		} else {
			this.frameTimer += deltaTime;
		}
	}
}

export class EnemyA extends Enemy {
	sw = 100;
	sh = 100;
	width = 30;
	height = 20;
	x: number;
	y = 0;
	defaultSpeed = 2;
	speedY = 0.2;
	speedX = 0;
	maxFrame = 4;
	image = document.getElementById('spaceinv-player') as HTMLImageElement;

	constructor(game: SpaceInvaders) {
		super(game);
		this.frameY = 5;
		this.x = Math.random() * this.game.width;
	}

	update(deltaTime: number) {
		super.update(deltaTime);
	}
	draw(context: CanvasRenderingContext2D) {
		super.draw(context);
	}
}
export class EnemyB extends Enemy {
	sw = 100;
	sh = 100;
	width = 50;
	height = 40;
	x: number;
	y = 50;
	speedY = 1;
	speedX = 0;
	maxFrame = 4;
	image = document.getElementById('spaceinv-player') as HTMLImageElement;

	constructor(game: SpaceInvaders) {
		super(game);
		this.frameY = 6;
		this.x = Math.random() * this.game.width;
	}
	update(deltaTime: number) {
		super.update(deltaTime);
	}
	draw(context: CanvasRenderingContext2D) {
		super.draw(context);
	}
}
// class EnemyBoss extends Enemy {}
