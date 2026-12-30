import { BasePickup } from "./BasePickup.js";
import { FlxPoint } from "../flixel/FlxPoint.js";
import { Assets } from "../flixel/Assets.js";
import { Util } from "../Util.js";
import { Stats } from "../Stats.js";
import { GameState } from "../GameState.js";

export class GoldFishPickup extends BasePickup {
	static cons(g) {
		let rtv = g.getFirstAvailable(GoldFishPickup);
		if (rtv == null) {
			rtv = new GoldFishPickup();
			g.add(rtv);
		}
		return rtv;
	}

	constructor() {
		super();
		this.loadGraphic(Assets.getBitmapData("assets/images/char/goldfish.png"));
		this._ct = 0;
		this._vel = new FlxPoint();
		this._flash_ct = 0;
		this._magneted = false;
	}

	init(x, y) {
		this.reset(x, y);
		this._ct = 0;
		this._vel.x = Util.float_random(-0.5, 0.5);
		this._vel.y = Util.float_random(-0.5, 0.5);
		this._magneted = false;
		return this;
	}

	game_update() {
		const spawn = GameState.instance._player.get_bullet_spawn();
		if (Util.flxpt(this.x, this.y).distanceTo(Util.flxpt2(spawn.x, spawn.y)) < 60) {
			this._magneted = true;
		}

		this.x += this._vel.x;
		this.y += this._vel.y;

		this.flipX = this._vel.x > 0;

		if (this._magneted) {
			const player = GameState.instance._player.get_bullet_spawn();
			const v = Util.normalized(player.x - this.x, player.y - this.y);
			v.scaleBy(5.5);
			this._vel.x = v.x;
			this._vel.y = v.y;
		}

		if (this._flash_ct % 100 === 0) {
			this._vel.x = Util.float_random(-0.5, 0.5);
			this._vel.y = Util.float_random(-0.5, 0.5);
		}

		this._ct += 0.001;
		this._flash_ct++;
		if (this._ct > 0.7) {
			if (this._flash_ct % 10 === 0) {
				this.alpha = this.alpha === 1 ? 0.6 : 1;
			}
		} else {
			this.alpha = 1;
		}

		if (this._ct >= 1) {
			this.kill();
		}
	}

	pickup_effect() {
		this.kill();
		Stats._current_fish++;
		Stats._collected_fish++;

		Util.sfx("sfx_bone_1.mp3");
	}
}
