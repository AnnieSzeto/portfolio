import type { SpaceInvaders } from './spaceinvaders';

class Layer {
	x = 0;
	y = 0;

	constructor(
		public game: SpaceInvaders,
		public width: number,
		public height: number,
		public speedModifier: number,
		public image: CanvasImageSource
	) {}

	update() {
		if (this.y > this.height) this.y = 0;
		else this.y += this.game.speed * this.speedModifier;
	}
	draw(context: CanvasRenderingContext2D) {
		context.drawImage(this.image, this.x, this.y, this.width, this.height);
		context.drawImage(this.image, this.x, this.y - this.height, this.width, this.height);
	}
}

export class Background {
	width = 600;
	height = 600;
	layer1image: HTMLImageElement;
	layer2image: HTMLImageElement;
	layer3image: HTMLImageElement;
	layer1: Layer;
	layer2: Layer;
	layer3: Layer;
	backgroundLayers: Layer[];

	constructor(public game: SpaceInvaders) {
		this.layer1image = document.getElementById('spaceinv-layer1') as HTMLImageElement;
		this.layer2image = document.getElementById('spaceinv-layer2') as HTMLImageElement;
		this.layer3image = document.getElementById('spaceinv-layer3') as HTMLImageElement;
		this.layer1 = new Layer(this.game, this.width, this.height, 0.2, this.layer1image);
		this.layer2 = new Layer(this.game, this.width, this.height, 0.4, this.layer2image);
		this.layer3 = new Layer(this.game, this.width, this.height, 0.6, this.layer3image);
		this.backgroundLayers = [this.layer1, this.layer2, this.layer3];
	}

	update() {
		this.backgroundLayers.forEach((layer) => {
			layer.update();
		});
	}
	draw(context: CanvasRenderingContext2D) {
		this.backgroundLayers.forEach((layer) => {
			layer.draw(context);
		});
	}
}
