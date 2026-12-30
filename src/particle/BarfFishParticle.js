import { BaseParticle } from "./BaseParticle.js";
import { Assets } from "../flixel/Assets.js";
import { Util } from "../Util.js";
import { BezierCurve } from "../BezierCurve.js";
import { TopState } from "../TopState.js";

export class BarfFishParticle extends BaseParticle {
	static cons_particle(g) {
		let rtv = g.getFirstAvailable(BarfFishParticle);
		if (rtv == null) {
			rtv = new BarfFishParticle();
			g.add(rtv);
		}
		return rtv;
	}

	constructor() {
		super();
		this.loadGraphic(Assets.getBitmapData("assets/images/char/goldfish.png"));
		this._ct = 0;
		this._curve = null;
	}

	init(start, end) {
		this.reset(start.x, start.y);
		this._ct = 0;
		const rnd = Util.float_random(80, 150);
		this._curve = BezierCurve.curve_pool_get().cons(
			BezierCurve.point_pool_get(start.x, start.y),
			BezierCurve.point_pool_get(start.x - 30, start.y - rnd),
			BezierCurve.point_pool_get(end.x + 30, end.y - rnd),
			BezierCurve.point_pool_get(end.x, end.y)
		);
		return this;
	}

	game_update() {
		this._ct += 0.03;
		let pt = this._curve.get_pt_for_t(this._ct);
		this.x = pt.x;
		this.y = pt.y;
		BezierCurve.point_pool_dispose(pt);
		pt = null;

		if (this._ct >= 1) {
			BezierCurve.curve_pool_dispose(this._curve);
			this._curve = null;
			this.kill();

			if (TopState.instance != null) {
				TopState.instance.fish_feed_anim_complete();
			}
		}
	}
}
