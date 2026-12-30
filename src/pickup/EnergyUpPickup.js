import { GoldFishPickup } from "./GoldFishPickup.js";
import { Assets } from "../flixel/Assets.js";
import { Util } from "../Util.js";
import { Stats } from "../Stats.js";

export class EnergyUpPickup extends GoldFishPickup {
	static cons(g) {
		let rtv = g.getFirstAvailable(EnergyUpPickup);
		if (rtv == null) {
			rtv = new EnergyUpPickup();
			g.add(rtv);
		}
		return rtv;
	}

	constructor() {
		super();
		this.loadGraphic(Assets.getBitmapData("assets/images/fx/plusen.png"));
		this._t = 0;
		this.setGlow(0x4268f1, 0.8, 15, 15);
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
		Stats._max_energy += 10;
		Stats._current_energy = Stats._max_energy;
		Util.sfx("sfx_powerup.mp3");
	}
}
