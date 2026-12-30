import { FlxSprite } from "../flixel/FlxSprite.js";
import { FlxPoint } from "../flixel/FlxPoint.js";
import { Vector3D } from "../flixel/Vector3D.js";
import { Assets } from "../flixel/Assets.js";
import { Util } from "../Util.js";

export class TopPenguin extends FlxSprite {
	static MODE_STARTPT = 0;
	static MODE_ENDPT = 1;
	static MODE_STARTPT_TO_ENDPT = 2;
	static MODE_ENDPT_TO_STARTPT = 3;

	static cons(g) {
		let rtv = g.getFirstAvailable(TopPenguin);
		if (rtv == null) {
			rtv = new TopPenguin();
			g.add(rtv);
		}
		return rtv;
	}

	constructor() {
		super();
		this._initial_start_pt = new FlxPoint();
		this._initial_end_pt = new FlxPoint();

		this._startpt = new FlxPoint();
		this._endpt = new FlxPoint();
		this._is_moving = false;

		this._mode = TopPenguin.MODE_STARTPT;
		this._do_something_ct = Util.int_random(250, 500);
		this._cur_anim = "NONE";
	}

	init(x, y) {
		this.setPosition(x, y);
		this.loadGraphic(Assets.getBitmapData("assets/images/top/random_penguin_anim.png"), true, 44, 86);
		this.animation.add("stand", [0], 30, true);
		this.animation.add("walk", [1, 2, 3, 2], 5, true);
		this.animation.play("stand");
		this._startpt.set(x, y);
		this.set_wander_dx(-1);
		return this;
	}

	set_wander_dx(dx) {
		this._endpt.set(this._startpt.x + dx, this._startpt.y);
		this._initial_start_pt.set(this._startpt.x, this._startpt.y);
		this._initial_end_pt.set(this._endpt.x, this._endpt.y);

		this._endpt.set(this._startpt.x + dx * Util.float_random(0.1, 1), this._startpt.y);
		return this;
	}

	set_opacity(alpha) {
		this.alpha = alpha;
		return this;
	}

	set_scale(scale) {
		this.scale.set(scale, scale);
		return this;
	}

	update() {
		super.update();

		this._do_something_ct = Math.floor(Math.max(50, this._do_something_ct - 1));
		const do_something = Util.int_random(0, this._do_something_ct);

		const cond1 = (do_something <= this._do_something_ct / 100) && do_something !== 0;
		const cond2 = (do_something >= this._do_something_ct / 100 && do_something <= this._do_something_ct / 100 * 2) && do_something !== 0;
		const cond3 = do_something === 0;

		if (this._mode === TopPenguin.MODE_STARTPT) {
			this._is_moving = false;
			if (cond1) {
				this.flipX = false;
			} else if (cond2) {
				this.flipX = true;
			} else if (cond3) {
				this._mode = TopPenguin.MODE_STARTPT_TO_ENDPT;
			}
		} else if (this._mode === TopPenguin.MODE_ENDPT) {
			this._is_moving = false;
			if (cond1) {
				this.flipX = false;
			} else if (cond2) {
				this.flipX = true;
			} else if (cond3) {
				this._mode = TopPenguin.MODE_ENDPT_TO_STARTPT;
			}
		} else if (this._mode === TopPenguin.MODE_STARTPT_TO_ENDPT || this._mode === TopPenguin.MODE_ENDPT_TO_STARTPT) {
			this._is_moving = true;
			let dp;
			if (this._mode === TopPenguin.MODE_ENDPT_TO_STARTPT) {
				dp = new Vector3D(this._startpt.x - this.x, this._startpt.y - this.y);
			} else {
				dp = new Vector3D(this._endpt.x - this.x, this._endpt.y - this.y);
			}
			if (dp.length <= 0.25) {
				if (this._mode === TopPenguin.MODE_ENDPT_TO_STARTPT) {
					this.x = this._startpt.x;
					this.y = this._startpt.y;
					this._mode = TopPenguin.MODE_STARTPT;

					const nv = new Vector3D(
						this._initial_end_pt.x - this._initial_start_pt.x,
						this._initial_end_pt.y - this._initial_start_pt.y
					);
					nv.scaleBy(Util.float_random(0.1, 1));
					this._endpt.set(this._initial_start_pt.x + nv.x, this._initial_start_pt.y + nv.y);
				} else {
					this.x = this._endpt.x;
					this.y = this._endpt.y;
					this._mode = TopPenguin.MODE_ENDPT;

					const nv = new Vector3D(
						this._initial_start_pt.x - this._initial_end_pt.x,
						this._initial_start_pt.y - this._initial_end_pt.y
					);
					nv.scaleBy(Util.float_random(0.1, 1));
					this._startpt.set(this._initial_end_pt.x + nv.x, this._initial_end_pt.y + nv.y);
				}
				this._do_something_ct = Util.int_random(250, 500);
			} else {
				dp.normalize();
				dp.scaleBy(0.25);
				this.x += dp.x;
				this.y += dp.y;
				if (dp.x < 0) {
					this.flipX = false;
				} else {
					this.flipX = true;
				}
			}
		}

		if (this._is_moving) {
			this.play("walk");
		} else {
			this.play("stand");
		}
	}

	play(anim) {
		if (anim !== this._cur_anim) {
			this._cur_anim = anim;
			this.animation.play(anim);
		}
	}
}
