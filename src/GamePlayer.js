import { FlxG } from "./flixel/FlxG.js";
import { FlxSprite } from "./flixel/FlxSprite.js";
import { FlxGroup } from "./flixel/FlxGroup.js";
import { FlxVector } from "./flixel/FlxVector.js";
import { Vector3D } from "./flixel/Vector3D.js";
import { Assets } from "./flixel/Assets.js";
import { Stats, ControlMode } from "./Stats.js";
import { Util } from "./Util.js";
import { GameState, GameStateMode } from "./GameState.js";

export class GamePlayer extends FlxGroup {
	constructor() {
		super();

		this._body = new FlxSprite();
		this._hitbox = new FlxSprite();

		this._dash_ct = 0;
		this._dash_vec = new FlxVector();

		this._x = 0.0;
		this._y = 0.0;
		this._vx = 0.0;
		this._vy = 0.0;
		this._angle = 0.0;

		this._tar_ang = 0;
		this._hitbox_flash_ct = 0;
		this._bullet_facing = new Vector3D();
		this._bullet_spawn = new Vector3D();

		this._body.loadGraphic(Assets.getBitmapData("assets/images/char/player.png"), true, 50, 78);

		this._body.animation.add("stand", [0, 1, 2, 3, 2, 1], 2, true);
		this._body.animation.add("swim", [4, 5, 6, 7, 6, 5], 10, true);
		this._body.animation.add("dash", [8, 9], 15, true);
		this._body.animation.play("stand", true);

		this._hitbox.loadGraphic(Assets.getBitmapData("assets/images/player_hitbox.png"));

		this.add(this._body);
		this.add(this._hitbox);
		this._hitbox.alpha = 0;
	}

	rotate_to(tar_ang) {
		this._tar_ang = tar_ang + 90;
	}

	game_update() {
		super.update();

		let facing_x = 0.0;
		let facing_y = 0.0;
		if (FlxG.touch.active) {
			if (FlxG.touch.moveX !== 0 || FlxG.touch.moveY !== 0) {
				facing_x = -FlxG.touch.moveX;
				facing_y = -FlxG.touch.moveY;
			} else {
				if (Util.move_left()) facing_x = 1;
				if (Util.move_right()) facing_x = -1;
				if (Util.move_up()) facing_y = 1;
				if (Util.move_down()) facing_y = -1;
			}
		} else if (Stats._control_mode === ControlMode.ControlMode_ARROWZX) {
			if (Util.move_left()) {
				facing_x = 1;
			}
			if (Util.move_right()) {
				facing_x = -1;
			}
			if (Util.move_up()) {
				facing_y = 1;
			}
			if (Util.move_down()) {
				facing_y = -1;
			}
		} else if (FlxG.mouse.x !== this.get_bullet_spawn().x) {
			const spawn = this.get_bullet_spawn();
			const v = Util.normalized(FlxG.mouse.x - spawn.x, FlxG.mouse.y - spawn.y);
			facing_x = -v.x;
			facing_y = -v.y;
		}

		if (facing_x !== 0 || (facing_y !== 0 && GameState.instance._mode === GameStateMode.GameStateMode_Gameplay)) {
			this.rotate_to(Math.atan2(facing_y, facing_x) * Util.RAD_TO_DEG);
		}

		this._angle += Util.lerp_deg(this._angle, this._tar_ang, 0.2);
		this._body.angle = this._angle;
		this._body.x = this._x;
		this._body.y = this._y;
		this._hitbox.x = this.get_bullet_spawn().x;
		this._hitbox.y = this.get_bullet_spawn().y;

		this._hitbox.alpha *= 0.9;
		this._hitbox_flash_ct++;
		if (this._hitbox_flash_ct % 30 === 0) {
			this._hitbox.alpha = 1;
		}

		if (this._dash_ct > 0) {
			this._body.animation.play("dash");
		} else if (Util.flxpt(this._vx, this._vy).distanceTo(Util.FLXPT_ZERO) < 3) {
			this._body.animation.play("stand");
		} else {
			this._body.animation.play("swim");
		}
	}

	get_bullet_facing(sc) {
		this._bullet_facing.x = Math.cos((this._angle + 90) * Util.DEG_TO_RAD);
		this._bullet_facing.y = Math.sin((this._angle + 90) * Util.DEG_TO_RAD);
		this._bullet_facing.scaleBy(sc);
		return this._bullet_facing;
	}

	get_bullet_spawn() {
		this._bullet_spawn.x = this._x + 11;
		this._bullet_spawn.y = this._y + 20;
		this._bullet_spawn.z = 0;
		return this._bullet_spawn;
	}
}
