import { BaseEnemy } from "./BaseEnemy.js";
import { FlxG } from "../flixel/FlxG.js";
import { FlxPoint } from "../flixel/FlxPoint.js";
import { Assets } from "../flixel/Assets.js";
import { Util } from "../Util.js";
import { Bullet } from "../Bullet.js";
import { GameState } from "../GameState.js";
import { RotateFadeVelParticle } from "../particle/RotateFadeVelParticle.js";
import { GoldFishPickup } from "../pickup/GoldFishPickup.js";
import { EnergyUpPickup } from "../pickup/EnergyUpPickup.js";
import { OneUpPickup } from "../pickup/OneUpPickup.js";

export class BigJellyfishEnemy extends BaseEnemy {
	static cons(g) {
		let rtv = g.getFirstAvailable(BigJellyfishEnemy);
		if (rtv == null) {
			rtv = new BigJellyfishEnemy();
			g.add(rtv);
		}
		return rtv;
	}

	constructor() {
		super();
		this.loadGraphic(Assets.getBitmapData("assets/images/char/bigjelly_anim.png"), true, 80, 92);
		this.animation.add("stand", [0, 1, 2], 15, true);
		this.animation.add("flash", [2, 3, 2, 3, 4, 5, 6], 10, false);
		this.animation.play("stand");

		this._xdir = 1;
		this._tar = new FlxPoint();
		this._delay = 0;
	}

	init(x, y, xdir) {
		this.reset(x, y);
		this.health = 4;
		this._tar.set(x + xdir * 80, y);
		this._xdir = xdir;
		this._delay = 0;
		this.flipX = this._xdir < 0;
		this.animation.play("stand");
	}

	game_update() {
		super.game_update();

		if (this._delay > 0) {
			this._delay--;

			if (this._delay < 8 && this._delay > -4 && (this.animation.curAnim == null || this.animation.curAnim.name !== "flash")) {
				this.animation.play("flash");
			}

			if (this._delay <= 0) {
				const v = Util.normalized(Util.float_random(60, 120) * this._xdir, Util.float_random(-100, 100));
				v.scaleBy(220);
				this._tar.set(this.x + v.x, this.y + v.y);

				if (Util.pt_dist(this.x, this.y, GameState.instance._player._x, GameState.instance._player._y) > 40) {
					Util.sfx("sfx_wavebullet.mp3");
					let i = 0.0;
					while (i < 3.14 * 2) {
						const dv = Util.normalized(Math.cos(i), Math.sin(i));
						dv.scaleBy(2);
						Bullet.cons_bullet(GameState.instance._enemy_bullets, true).init(this.x, this.y, dv.x, dv.y);
						i += 0.2;
					}
				}
			}
		} else if (Util.pt_dist(this.x, this.y, this._tar.x, this._tar.y) < 4) {
			this._delay = Util.float_random(10, 40);
			if (this.animation.curAnim == null || this.animation.curAnim.finished) {
				this.animation.play("stand");
			}
		} else {
			const p = Util.drp_pos(Util.flxpt(this.x, this.y), this._tar, 60);
			this.x = p.x;
			this.y = p.y;
			if (this.animation.curAnim == null || this.animation.curAnim.finished) {
				this.animation.play("stand");
			}

			if (this.x < 0 || this.y < 0 || this.x > FlxG.width || this.y > FlxG.height) {
				this.kill();
			}
		}
	}

	death_effect() {
		RotateFadeVelParticle.cons_particle(GameState.instance._particles).init(this.x, this.y).p_set_alpha(1, 0).p_set_scale(2);
		if (GameState.instance.do_1up(2)) {
			OneUpPickup.cons(GameState.instance._pickups).init(this.x + Util.float_random(-40, 40), this.y + Util.float_random(-40, 40));
		} else if (GameState.instance.do_energyup(2)) {
			EnergyUpPickup.cons(GameState.instance._pickups).init(this.x + Util.float_random(-40, 40), this.y + Util.float_random(-40, 40));
		} else {
			for (let i = 0; i < 2; i++) {
				GoldFishPickup.cons(GameState.instance._pickups).init(this.x + Util.float_random(-10, 10), this.y + Util.float_random(-10, 10));
			}
		}
	}
}
