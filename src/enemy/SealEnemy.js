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

export class SealEnemy extends BaseEnemy {
	static cons(g) {
		let rtv = g.getFirstAvailable(SealEnemy);
		if (rtv == null) {
			rtv = new SealEnemy();
			g.add(rtv);
		}
		return rtv;
	}

	constructor() {
		super();
		this.loadGraphic(Assets.getBitmapData("assets/images/char/seal.png"));
		this.centerOrigin();

		this._xdir = 1;
		this._initial_follow = true;
		this._vel = new Vector3D();
		this._ct = 0;
		this._tar_vel = new Vector3D();
		this._tar_ang = 0;
	}

	init(x, y, xdir) {
		this.reset(x, y);
		this._xdir = xdir;
		this.health = 6;
		this.flipX = true;
		this.flipY = xdir < 0;
		this._initial_follow = true;
		this._vel.x = xdir;
		this._vel.y = Util.float_random(-2, 2);
		this._vel.normalize();
		this._vel.scaleBy(4);
		this.scale.x = 0.8;
		this.scale.y = 0.8;
	}

	game_update() {
		super.game_update();
		this._ct++;

		this.angle = Math.atan2(this._vel.y, this._vel.x) * Util.RAD_TO_DEG;

		if (this._initial_follow) {
			let v = Util.normalized(GameState.instance._player._x - this.x, GameState.instance._player._y - this.y);
			v.scaleBy(0.15);
			this._vel.x += v.x;
			this._vel.y += v.y;
			this._vel.normalize();
			this._vel.scaleBy(4);

			this.x += this._vel.x;
			this.y += this._vel.y;

			if (Util.pt_dist(this.x, this.y, GameState.instance._player._x, GameState.instance._player._y) > 150 && this._ct % 4 === 0) {
				const spawn = GameState.instance._player.get_bullet_spawn();
				const dv = Util.normalized(
					spawn.x - this.x + Util.float_random(-40, 40),
					spawn.y - this.y + Util.float_random(-40, 40)
				);
				dv.scaleBy(2.5);
				Bullet.cons_bullet(GameState.instance._enemy_bullets, true).init(this.x + 25, this.y + 12.5, dv.x, dv.y);
				Util.sfx("shoot2.mp3", 0.25);
			}

			if (Util.pt_dist(this.x, this.y, GameState.instance._player._x, GameState.instance._player._y) < 170) {
				this._initial_follow = false;
				v.normalize();
				v.negate();
				const normal = v.crossProduct(Util.Z_VEC);
				normal.normalize();
				normal.scaleBy(Util.float_random(-1.4, 1.4));
				v = Util.normalized(v.x + normal.x, v.y + normal.y);
				v.scaleBy(5);

				this._tar_vel.x = v.x;
				this._tar_vel.y = v.y;

				let i = 0.0;
				Util.sfx("sfx_wavebullet.mp3");
				while (i < 3.14 * 2) {
					const dv = Util.normalized(Math.cos(i), Math.sin(i));
					dv.scaleBy(2);
					Bullet.cons_bullet(GameState.instance._enemy_bullets, true).init(this.x + 25, this.y + 12.5, dv.x, dv.y);
					i += 0.4;
				}
			}
		} else {
			this._vel.x = Util.drp(this._vel.x, this._tar_vel.x, 30);
			this._vel.y = Util.drp(this._vel.y, this._tar_vel.y, 30);
			this._vel.normalize();
			this._vel.scaleBy(5);

			this.x += this._vel.x;
			this.y += this._vel.y;
		}

		if (this.x < -200 || this.y < -200 || this.x > FlxG.width + 200 || this.y > FlxG.height + 200) {
			this.kill();
		}
	}

	death_effect() {
		RotateFadeVelParticle.cons_particle(GameState.instance._particles).init(this.x, this.y).p_set_alpha(1, 0).p_set_scale(3);
		if (GameState.instance.do_1up(5)) {
			OneUpPickup.cons(GameState.instance._pickups).init(this.x + Util.float_random(-40, 40), this.y + Util.float_random(-40, 40));
		} else if (GameState.instance.do_energyup(5)) {
			EnergyUpPickup.cons(GameState.instance._pickups).init(this.x + Util.float_random(-40, 40), this.y + Util.float_random(-40, 40));
		} else {
			for (let i = 0; i < 5; i++) {
				GoldFishPickup.cons(GameState.instance._pickups).init(this.x + Util.float_random(-10, 10), this.y + Util.float_random(-10, 10));
			}
		}
	}
}
