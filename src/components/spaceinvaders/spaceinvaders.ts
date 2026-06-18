import Player from './player';
import InputHandler from './input';
import { Background } from './background';
import { EnemyA, EnemyB, type Enemy } from './enemy';
import type { Laser } from './laser';
import { UI } from './ui';

export class SpaceInvaders {
	player: Player;
	background: Background;
	input: InputHandler;
	UI: UI;
	maxSpeed: number = 3;
	speed: number = 0.5 * this.maxSpeed;
	enemies: Enemy[] = [];
	enemyTimer = 0;
	enemyInterval = 1000;
	lasers: Laser[] = [];
	score = 0;
	fontColor = 'black';
	gameOver = false;

	constructor(
		public width: number,
		public height: number,
		public wrapper: HTMLElement,
		public highscore: number
	) {
		this.width = width;
		this.height = height;
		this.player = new Player(this);
		this.background = new Background(this);
		this.input = new InputHandler(wrapper);
		this.UI = new UI(this, this.player);
	}

	update(deltaTime: number) {
		// add enemies
		if (this.enemyTimer > this.enemyInterval) {
			this.addEnemy();
			this.enemyTimer = 0;
		} else this.enemyTimer += deltaTime;

		// update
		this.background.update();
		this.player.update(this.input.keys, deltaTime);
		this.enemies.forEach((enemy) => enemy.update(deltaTime));
		this.lasers.forEach((laser) => laser.update());

		//removing game objects
		this.enemies = this.enemies.filter((enemy) => !enemy.markfordeletion);
		this.lasers = this.lasers.filter((laser) => !laser.markfordeletion);
	}
	draw(context: CanvasRenderingContext2D) {
		this.background.draw(context);
		this.player.draw(context);
		this.enemies.forEach((enemy) => enemy.draw(context));
		this.lasers.forEach((laser) => laser.draw(context));
		this.UI.draw(context);
	}
	addEnemy() {
		this.enemies.push(new EnemyA(this));
		this.enemies.push(new EnemyB(this));
	}
}
