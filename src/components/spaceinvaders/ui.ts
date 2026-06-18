import type Player from './player';
import type { SpaceInvaders } from './spaceinvaders';

export class UI {
	fontSize = 16;
	fontFamily = 'Helvetica';

	constructor(
		public game: SpaceInvaders,
		public player: Player
	) {}

	draw(context: CanvasRenderingContext2D) {
		context.fillStyle = this.game.fontColor;

		if (this.game.gameOver) {
			context.textAlign = 'center';
			context.font = this.fontSize * 2 + 'px ' + this.fontFamily;
			context.fillText('Game Over', this.game.width / 2, this.game.height / 2 - 20);

			context.textAlign = 'center';
			context.font = this.fontSize * 1.5 + 'px ' + this.fontFamily;
			context.fillText(
				'Your Score: ' + this.game.score,
				this.game.width / 2,
				this.game.height / 2 + 10
			);
		} else {
			context.textAlign = 'left';
			context.font = this.fontSize * 0.8 + 'px ' + this.fontFamily;
			context.fillText('Highscore: ' + this.game.highscore, 20, 30);

			context.font = this.fontSize + 'px ' + this.fontFamily;
			context.fillText('Score: ' + this.game.score, 20, 50);

			const heart = document.getElementById('spaceinv-heart') as HTMLImageElement;
			for (let hp = 0; hp < this.player.healthPts; hp++) {
				context.drawImage(heart, 20 + hp * 23, 70, 20, 20);
			}
		}
	}
}
