import { GoldFishPickup } from "./GoldFishPickup.js";
import { Assets } from "../flixel/Assets.js";
import { Util } from "../Util.js";
import { Stats } from "../Stats.js";

export class OneUpPickup extends GoldFishPickup {
	static cons(g) {
		let rtv = g.getFirstAvailable(OneUpPickup);
		if (rtv == null) {
			rtv = new OneUpPickup();
			g.add(rtv);
		}
		return rtv;
	}

	constructor() {
		super();
		this.loadGraphic(Assets.getBitmapData("assets/images/fx/1up.png"));
		this._t = 0;
		this.setGlow(0x00ff00, 0.8, 15, 15);
	}

	game_update() {
		super.game_update();
		this.flipX = false;

		this._t += 0.1;
		if (this.glowFilter != null) {
			this.glowFilter.alpha = (Math.sin(this._t) + 1) / 2;
		}
	}

	pickup_effect() {
		this.kill();
		Stats._current_lives++;
		Util.sfx("sfx_powerup.mp3");
	}
}
