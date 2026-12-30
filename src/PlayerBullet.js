import { FlxG } from "./flixel/FlxG.js";
import { FlxSprite } from "./flixel/FlxSprite.js";
import { Assets } from "./flixel/Assets.js";
import { Util } from "./Util.js";

export class PlayerBullet extends FlxSprite {
	static ct = 0;

	static cons_bullet(g) {
		let rtv = g.getFirstAvailable(PlayerBullet);
		if (rtv == null) {
			rtv = new PlayerBullet();
			g.add(rtv);
		}
		return rtv;
	}

	constructor() {
		super();
		this.loadGraphic(Assets.getBitmapData("assets/images/fx/player_bullet.png"));
	}

	init(x, y, vx, vy) {
		this.reset(x, y);
		this.velocity.x = vx;
		this.velocity.y = vy;

		this.angle = Math.atan2(vy, vx) * Util.RAD_TO_DEG - 90;
		return this;
	}

	update() {
		this.x += this.velocity.x;
		this.y += this.velocity.y;

		if (this.x < 0 || this.y < 0 || this.x > FlxG.width || this.y > FlxG.height) {
			this.kill();
		}
	}
}
