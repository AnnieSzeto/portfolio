import type Player from './player';
import type { SpaceInvaders } from './spaceinvaders';

export class Laser {
	speed = 5;
	sw = 50;
	sh = 50;
	y: number;
	x: number;
	width = 10;
	height = 20;
	markfordeletion = false;
	image = document.getElementById('spaceinv-player') as HTMLImageElement;
	frameX = 0;
	frameY = 14;

	constructor(
		public game: SpaceInvaders,
		public player: Player
	) {
		this.x = this.player.x + this.player.width / 2 - this.width / 2;
		this.y = this.player.y;
	}

	update() {
		this.checkCollision();
		this.y -= this.speed + this.game.speed;
		if (this.y + this.height < 0) this.markfordeletion = true;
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

	checkCollision() {
		this.game.enemies.forEach((enemy) => {
			if (
				this.x < enemy.x + enemy.width &&
				this.x + this.width > enemy.x &&
				this.y < enemy.y + enemy.height &&
				this.y + this.height > enemy.y
			) {
				enemy.healthPts -= 1;
				if (enemy.healthPts <= 0) {
					enemy.markfordeletion = true;
					this.game.score += 10;
				}
				this.markfordeletion = true;
			} else {
			}
		});
	}
}

enum LASER_STATES {
	SHOOT = 0,
	HIT = 1
}

abstract class LaserState {
	constructor(public state: LASER_STATES) {}
	abstract enter(): void;
}

class LaserShoot {
	// constructor(public player)
}
