import { BaseEnemy } from "./BaseEnemy.js";
import { FlxG } from "../flixel/FlxG.js";
import { Assets } from "../flixel/Assets.js";
import { Util } from "../Util.js";
import { Bullet } from "../Bullet.js";
import { GameState } from "../GameState.js";
import { RotateFadeVelParticle } from "../particle/RotateFadeVelParticle.js";
import { GoldFishPickup } from "../pickup/GoldFishPickup.js";
import { EnergyUpPickup } from "../pickup/EnergyUpPickup.js";
import { OneUpPickup } from "../pickup/OneUpPickup.js";

export class TunaEnemy extends BaseEnemy {
	static cons(g) {
		let rtv = g.getFirstAvailable(TunaEnemy);
		if (rtv == null) {
			rtv = new TunaEnemy();
			g.add(rtv);
		}
		return rtv;
	}

	constructor() {
		super();
		this.loadGraphic(Assets.getBitmapData("assets/images/char/tuna.png"));
		this._xdir = 1;
		this._ydir = 1;
		this._ct = 0;
	}

	init(x, y, xdir, ydir) {
		this.reset(x, y);
		this._xdir = xdir;
		this._ydir = ydir;
		this.health = 4;
		this.flipX = this._xdir > 0;
	}

	game_update() {
		super.game_update();
		this.x += this._xdir * 4;
		this._ct++;
		if (this._ct % 10 === 0) {
			Util.sfx("shoot3.mp3", 0.3);
			Bullet.cons_bullet(GameState.instance._enemy_bullets, true).init(this.x + 72 / 2, this.y + 38 / 2, 0, 3 * this._ydir);
		}

		if (this.x < -100 || this.y < -100 || this.x > FlxG.width + 100 || this.y > FlxG.height + 100) {
			this.kill();
		}
	}

	death_effect() {
		RotateFadeVelParticle.cons_particle(GameState.instance._particles).init(this.x, this.y).p_set_alpha(1, 0).p_set_scale(1.5);
		if (GameState.instance.do_1up(3)) {
			OneUpPickup.cons(GameState.instance._pickups).init(this.x + Util.float_random(-40, 40), this.y + Util.float_random(-40, 40));
		} else if (GameState.instance.do_energyup(3)) {
			EnergyUpPickup.cons(GameState.instance._pickups).init(this.x + Util.float_random(-40, 40), this.y + Util.float_random(-40, 40));
		} else {
			for (let i = 0; i < 3; i++) {
				GoldFishPickup.cons(GameState.instance._pickups).init(this.x + Util.float_random(-10, 10), this.y + Util.float_random(-10, 10));
			}
		}
	}
}
