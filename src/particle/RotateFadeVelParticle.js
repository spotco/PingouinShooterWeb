import { BaseParticle } from "./BaseParticle.js";
import { Assets } from "../flixel/Assets.js";
import { Util } from "../Util.js";

export class RotateFadeVelParticle extends BaseParticle {
	static cons_particle(g) {
		let rtv = g.getFirstAvailable(RotateFadeVelParticle);
		if (rtv == null) {
			rtv = new RotateFadeVelParticle();
			g.add(rtv);
		}
		return rtv;
	}

	constructor() {
		super();
		this.loadGraphic(Assets.getBitmapData("assets/images/fx/enemy_explosion.png"));
		this._vx = 0;
		this._vy = 0;
		this._vr = 0;
		this._ct = 0;
		this._has_played_sfx = false;
		this._initial_alpha = 1;
		this._final_alpha = 1;
	}

	init(x, y) {
		this.reset(x, y);
		this._ct = 0;
		this.alpha = 1;
		this.scale.x = 1;
		this.scale.y = 1;
		this._has_played_sfx = false;
		return this;
	}

	p_set_velocity(vx, vy) {
		this._vx = vx;
		this._vy = vy;
		return this;
	}

	p_set_vr(vr) {
		this._vr = vr;
		return this;
	}

	p_set_scale(s) {
		this.scale.x = s;
		this.scale.y = s;
		return this;
	}

	p_final_scale(s) {
		return this;
	}

	p_set_alpha(initial, finalAlpha) {
		this._initial_alpha = initial;
		this._final_alpha = finalAlpha;
		return this;
	}

	game_update() {
		if (!this._has_played_sfx) {
			this._has_played_sfx = true;
			Util.sfx("sfx_explosion.mp3", Math.min(this.scale.x / 3, 1));
		}

		this.angle += this._vr;
		this.x += this._vx;
		this.y += this._vy;

		this.alpha = this._initial_alpha + (this._final_alpha - this._initial_alpha) * this._ct;

		this._ct += 0.1;
		if (this._ct >= 1) {
			this.kill();
		}
	}
}
