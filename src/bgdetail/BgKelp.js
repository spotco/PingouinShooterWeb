import { FlxSprite } from "../flixel/FlxSprite.js";
import { Assets } from "../flixel/Assets.js";

export class BgKelp extends FlxSprite {
	static cons(g) {
		let rtv = g.getFirstAvailable(BgKelp);
		if (rtv == null) {
			rtv = new BgKelp();
			g.add(rtv);
		}
		return rtv;
	}

	constructor() {
		super();
	}

	init(ct) {
		this.loadGraphic(Assets.getBitmapData("assets/images/bottom/kelp_anim.png"), true, 37, 286);
		if (ct === 0) {
			this.animation.add("stand", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], 10, true);
			this.setPosition(200, 100);
		} else if (ct === 1) {
			this.animation.add("stand", [10, 11, 12, 13, 14, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 11, true);
			this.setPosition(400, 180);
		} else {
			this.animation.add("stand", [13, 14, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 9, true);
			this.setPosition(650, 160);
		}
		this.animation.play("stand");
		return this;
	}
}
