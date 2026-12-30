import { BaseEnemy } from "./BaseEnemy.js";
import { FlxG } from "../flixel/FlxG.js";
import { Vector3D } from "../flixel/Vector3D.js";
import { Assets } from "../flixel/Assets.js";
import { Util } from "../Util.js";
import { Bullet } from "../Bullet.js";
import { GameState } from "../GameState.js";
import { RotateFadeVelParticle } from "../particle/RotateFadeVelParticle.js";
import { GoldFishPickup } from "../pickup/GoldFishPickup.js";
import { EnergyUpPickup } from "../pickup/EnergyUpPickup.js";
import { OneUpPickup } from "../pickup/OneUpPickup.js";

export class OrcaEnemy extends BaseEnemy {
	static cons(g) {
		let rtv = g.getFirstAvailable(OrcaEnemy);
		if (rtv == null) {
			rtv = new OrcaEnemy();
			g.add(rtv);
		}
		return rtv;
	}

	constructor() {
		super();
		this.loadGraphic(Assets.getBitmapData("assets/images/char/orca.png"));
		this.centerOrigin();

		this._xdir = 1;
		this._vel = new Vector3D();
		this._ct = 0;
		this._theta = 0;
	}

	init(x, y, xdir) {
		this.reset(x, y);
		this._xdir = xdir;
		this.health = 20;
		this.flipX = xdir > 0;
		this.scale.x = 0.7;
		this.scale.y = 0.8;
		this.updateHitbox();
		this._theta = 0;
		this.centerOrigin();
	}

	game_update() {
		super.game_update();
		this._ct++;
		this.x += this._xdir * 2;
		if (this._ct % 3 === 0) {
			this._theta += 0.1;
			const v = Util.normalized(Math.cos(this._theta), Math.sin(this._theta));
			v.scaleBy(3);
			Bullet.cons_bullet(GameState.instance._enemy_bullets, true).init(this.x + 70, this.y + 40, v.x, v.y);
			Util.sfx("shoot_orca.mp3", 0.3);
		}
		if (this.x < -200 || this.y < -200 || this.x > FlxG.width + 200 || this.y > FlxG.height + 200) {
			this.kill();
		}
	}

	death_effect() {
		RotateFadeVelParticle.cons_particle(GameState.instance._particles).init(this.x, this.y).p_set_alpha(1, 0).p_set_scale(3);
		if (GameState.instance.do_1up(8)) {
			OneUpPickup.cons(GameState.instance._pickups).init(this.x + Util.float_random(-40, 40), this.y + Util.float_random(-40, 40));
		} else if (GameState.instance.do_energyup(8)) {
			EnergyUpPickup.cons(GameState.instance._pickups).init(this.x + Util.float_random(-40, 40), this.y + Util.float_random(-40, 40));
		} else {
			for (let i = 0; i < 8; i++) {
				GoldFishPickup.cons(GameState.instance._pickups).init(this.x + Util.float_random(-10, 10), this.y + Util.float_random(-10, 10));
			}
		}
	}
}
