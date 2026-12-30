import { FlxG } from "./flixel/FlxG.js";
import { FlxSprite } from "./flixel/FlxSprite.js";
import { FlxState } from "./flixel/FlxState.js";
import { Assets } from "./flixel/Assets.js";
import { Stats } from "./Stats.js";
import { Util } from "./Util.js";
import { TopState } from "./TopState.js";

export class GameEndState extends FlxState {
	constructor() {
		super();
		this._player = null;
		this._baby = null;
		this._mode = 0;
		this._ct = 0;
		this._fadeout = null;

		this._theend = null;
		this._press_to_continue = null;
	}

	create() {
		super.create();
		FlxG.sound.playMusic(Assets.getMusic("assets/music/top.mp3"));
		this.add(new FlxSprite(0, 0, Assets.getBitmapData("assets/images/top/top_bg.png")));
		this.add(new FlxSprite(0, 0, Assets.getBitmapData("assets/images/top/top_smallcrowd.png")));

		this._player = TopState.cons_penguin(FlxG.width * 0.64, FlxG.height * 0.65, this);
		this._baby = TopState.cons_penguin(FlxG.width * 0.2, FlxG.height * 0.65, this);
		this._baby.flipX = true;
		this._mode = -1;

		this._fadeout = new FlxSprite();
		this._fadeout.makeGraphic(FlxG.width, FlxG.height, 0xFF000000);
		this._fadeout.alpha = 1;
		this.add(this._fadeout);

		this._theend = Util.cons_text(FlxG.width * 0.5 - 75, FlxG.height * 0.5, "The End", 0xFFFFFFFF, 32);
		this._theend.visible = false;
		this.add(this._theend);

		const restartPrompt = FlxG.touch.active ? "(Tap to restart)" : "(Press Z to restart)";
		this._press_to_continue = Util.cons_text(FlxG.width * 0.5 - 55, FlxG.height * 0.6, restartPrompt, 0xFFFFFFFF, 10);
		this._press_to_continue.visible = false;
		this.add(this._press_to_continue);
	}

	update() {
		super.update();
		if (this._mode === -1) {
			this._fadeout.alpha -= 0.05;
			if (this._fadeout.alpha <= 0) {
				this._mode = 0;
			}
		} else if (this._mode === 0) {
			if (this._baby.x < FlxG.width * 0.5) {
				this._baby.x += 3;
				this._baby.animation.play("walk");
			} else {
				this._player.animation.play("barf");
				this._baby.animation.play("barf");
				this._mode = 1;
				this._ct = 100;
			}
		} else if (this._mode === 1) {
			this._ct--;
			if (this._ct <= 0) {
				this._player.animation.play("walk");
				this._baby.animation.play("stand");
				this._mode = 2;
			}
		} else if (this._mode === 2) {
			this._player.x -= 3;
			if (this._player.x < FlxG.width * 0.3 && this._baby.x < FlxG.width * 0.64) {
				this._baby.animation.play("walk");
				this._baby.x += 1.5;
			} else if (this._baby.x >= FlxG.width * 0.64) {
				this._mode = 3;
				this._baby.animation.play("stand");
				this._player.animation.play("stand");
			}
		} else if (this._mode === 3) {
			this._fadeout.alpha += 0.05;
			if (this._fadeout.alpha >= 1) {
				this._theend.visible = true;
				this._press_to_continue.text = FlxG.touch.active ? "(Tap to restart)" : "(Press Z to restart)";
				this._press_to_continue.visible = true;
			}
			if (
				this._theend.visible &&
				(FlxG.keys.justPressed.Z ||
					FlxG.mouse.justPressed ||
					FlxG.touch.justTappedCanvas ||
					FlxG.touch.justPressedShoot)
			) {
				Stats._stage = 0;
				Stats.set_stage_params();
				FlxG.switchState(new TopState());
			}
		}
	}
}
