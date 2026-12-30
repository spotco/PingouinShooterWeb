import { FlxG } from "./flixel/FlxG.js";
import { FlxSprite } from "./flixel/FlxSprite.js";
import { FlxState } from "./flixel/FlxState.js";
import { FlxGroup } from "./flixel/FlxGroup.js";
import { FlxText } from "./flixel/FlxText.js";
import { FlxPoint } from "./flixel/FlxPoint.js";
import { Assets } from "./flixel/Assets.js";
import { Stats, ControlMode } from "./Stats.js";
import { Util } from "./Util.js";
import { GameUI } from "./GameUI.js";
import { GameState } from "./GameState.js";
import { GameEndState } from "./GameEndState.js";
import { BarfFishParticle } from "./particle/BarfFishParticle.js";
import { TopPenguin } from "./bgdetail/TopPenguin.js";

export const TopStateMode = {
	TopStateMode_Gameplay: "TopStateMode_Gameplay",
	TopStateMode_Fadeout_To_Game: "TopStateMode_Fadeout_To_Game",
	TopStateMode_Fadein_From_Game: "TopStateMode_Fadein_From_Game",
	TopStateMode_Fadeout_To_Next: "TopStateMode_Fadeout_To_Next"
};

export class TopState extends FlxState {
	static instance = null;

	constructor() {
		super();
		this._player = null;
		this._eat_target = null;

		this._top_penguins = new FlxGroup();

		this._mom_speechbubble = null;
		this._mom_speechbubble_fishreq = null;

		this._heart = null;
		this._particles = null;

		this._ui = null;
		this._mode = TopStateMode.TopStateMode_Fadein_From_Game;

		this._controls_arrowzx = null;
		this._controls_wasdmouse = null;
		this._controls_text = null;

		this._pressz = null;

		this._kill = false;
		this._heart_t = 0;
		this._player_barf_ct = 0;
		this._feedct = 0;
	}

	create() {
		super.create();
		FlxG.sound.playMusic(Assets.getMusic("assets/music/top.mp3"));
		TopState.instance = this;

		Stats._current_energy = Stats._max_energy;

		this.add(new FlxSprite(0, 0, Assets.getBitmapData("assets/images/top/top_bg.png")));

		const eat_target_offset = Util.flxpt(0, 0);

		this.add(this._top_penguins);
		if (Stats._stage === 0) {
			TopPenguin.cons(this._top_penguins).init(300, 230).set_scale(0.6).set_opacity(0.8).set_wander_dx(150);
			TopPenguin.cons(this._top_penguins).init(400, 240).set_scale(0.65).set_opacity(0.8).set_wander_dx(-100);
			TopPenguin.cons(this._top_penguins).init(500, 250).set_scale(0.7).set_opacity(0.8).set_wander_dx(-100);

			this.add(new FlxSprite(FlxG.width * 0.2, FlxG.height * 0.1, Assets.getBitmapData("assets/images/logo.png")));

			this.add(Util.cons_text(FlxG.width * 0.2, FlxG.height * 0.325, "Made by SPOTCO (spotcos.com) for LD29 Compo", 0xFF000000, 14));

			const bub = new FlxSprite(FlxG.width * 0.775, FlxG.height * 0.25, Assets.getBitmapData("assets/images/controls_bubble.png"));
			bub.alpha = 0.6;
			this.add(bub);
			this.add(Util.cons_text(FlxG.width * 0.775 + 5, FlxG.height * 0.25 + 5, "Control Mode:"));
			this._controls_text = Util.cons_text(FlxG.width * 0.78 + 5, FlxG.height * 0.4, "Shoot: Z\nDash: X\nFocus: Shift\nMove:\n   Arrow keys");
			this.add(this._controls_text);

			this._controls_arrowzx = new FlxSprite(FlxG.width * 0.79, FlxG.height * 0.286 + 2, Assets.getBitmapData("assets/images/controls_arrowzx.png"));
			this.add(this._controls_arrowzx);
			this._controls_wasdmouse = new FlxSprite(FlxG.width * 0.855, FlxG.height * 0.286 + 2, Assets.getBitmapData("assets/images/controls_wasdmouse.png"));
			this.add(this._controls_wasdmouse);

			this._eat_target = TopState.cons_mom_penguin(FlxG.width * 0.2, FlxG.height * 0.65, this);

			eat_target_offset.x = -20;
			eat_target_offset.y = -65;
		} else if (Stats._stage === 1) {
			this._eat_target = TopState.cons_penguin_with_egg(FlxG.width * 0.2, FlxG.height * 0.65, this);

			eat_target_offset.x = -20;
			eat_target_offset.y = -65;
		} else if (Stats._stage === 2) {
			const mom = TopState.cons_penguin(FlxG.width * 0.1, FlxG.height * 0.65, this);
			mom.flipX = true;
			this._eat_target = TopState.cons_baby(FlxG.width * 0.2, FlxG.height * 0.65 + 49, this);

			eat_target_offset.x = -30;
			eat_target_offset.y = -75;
		} else if (Stats._stage === 3) {
			this._eat_target = TopState.cons_fledgling(FlxG.width * 0.2, FlxG.height * 0.65 + 49, this);

			eat_target_offset.x = -30;
			eat_target_offset.y = -75;
		} else {
			Stats._stage = 0;
			Stats.set_stage_params();
			FlxG.switchState(new GameEndState());
			this._kill = true;
			return;
		}

		this._player = TopState.cons_penguin(FlxG.width * 0.64, FlxG.height * 0.65, this);

		this._mom_speechbubble = new FlxGroup();
		this.add(this._mom_speechbubble);

		const mom_speechbubble_bg = new FlxSprite(
			this._eat_target.x + eat_target_offset.x,
			this._eat_target.y + eat_target_offset.y,
			Assets.getBitmapData("assets/images/fx/speechbubble.png")
		);
		mom_speechbubble_bg.alpha = 0.7;
		this._mom_speechbubble.add(mom_speechbubble_bg);

		const fishicon = new FlxSprite(mom_speechbubble_bg.x + 15, mom_speechbubble_bg.y + 10, Assets.getBitmapData("assets/images/char/goldfish.png"));
		this._mom_speechbubble.add(fishicon);

		this._mom_speechbubble_fishreq = new FlxText(fishicon.x + 20, fishicon.y, 0, "");
		this._mom_speechbubble_fishreq.color = 0xFF000000;
		this._mom_speechbubble.add(this._mom_speechbubble_fishreq);
		this._mom_speechbubble.visible = false;

		this._pressz = new FlxText(mom_speechbubble_bg.x + 5, mom_speechbubble_bg.y + 30, 0, "", 15);
		this._pressz.color = 0xFF000000;
		this._mom_speechbubble.add(this._pressz);

		this._particles = new FlxGroup();
		this.add(this._particles);

		this._heart = new FlxSprite(this._eat_target.x + 60, this._eat_target.y - 65, Assets.getBitmapData("assets/images/fx/heart.png"));
		this._heart.scale.set(0.5, 0.5);
		this._heart.alpha = 0.6;
		this._heart.visible = false;
		this.add(this._heart);

		this._ui = new GameUI();
		this.add(this._ui);
		this._ui.game_update();

		this._mode = TopStateMode.TopStateMode_Fadein_From_Game;
		this._ui._fadeout.alpha = 1;

		this.update_controls();
	}

	update_controls() {
		if (FlxG.touch.active) {
			if (this._pressz != null) {
				this._pressz.size = 12;
				this._pressz.text = "Tap SHOOT!";
			}
			FlxG.mouse.visible = false;
			if (this._controls_arrowzx == null) return;
			this._controls_text.text = "Shoot: SHOOT\nDash: DASH\nFocus: FOCUS\nMove:\n   Stick";
			return;
		}
		if (Stats._control_mode === ControlMode.ControlMode_ARROWZX) {
			if (this._pressz != null) {
				this._pressz.size = 15;
				this._pressz.text = "Press Z!";
			}
			FlxG.mouse.visible = false;
			if (this._controls_arrowzx == null) return;
			this._controls_text.text = "Shoot: Z\nDash: X\nFocus: Shift\nMove:\n   Arrow keys";
		} else {
			if (this._pressz != null) {
				this._pressz.size = 15;
				this._pressz.text = "  Click!";
			}
			FlxG.mouse.visible = true;
			if (this._controls_arrowzx == null) return;
			this._controls_text.text = "Shoot: LMB\nDash: RMB\nFocus: Shift\nMove:\n   WASD";
		}
	}

	update() {
		super.update();
		if (this._kill) return;

		if (this._controls_arrowzx != null) {
			if (!FlxG.touch.active && FlxG.mouse.justPressed) {
				const mx = FlxG.mouse.x;
				const my = FlxG.mouse.y;
				const onArrow =
					mx >= this._controls_arrowzx.x &&
					mx <= this._controls_arrowzx.x + this._controls_arrowzx.width &&
					my >= this._controls_arrowzx.y &&
					my <= this._controls_arrowzx.y + this._controls_arrowzx.height;
				const onWasd =
					mx >= this._controls_wasdmouse.x &&
					mx <= this._controls_wasdmouse.x + this._controls_wasdmouse.width &&
					my >= this._controls_wasdmouse.y &&
					my <= this._controls_wasdmouse.y + this._controls_wasdmouse.height;

				if (onArrow) {
					Stats.set_control_mode(ControlMode.ControlMode_ARROWZX);
					this.update_controls();
				} else if (onWasd) {
					Stats.set_control_mode(ControlMode.ControlMode_WASDMOUSE);
					this.update_controls();
				} else if (Stats._control_mode === ControlMode.ControlMode_ARROWZX) {
					Stats.set_control_mode(ControlMode.ControlMode_WASDMOUSE);
					this.update_controls();
				}
			} else if (Stats._control_mode === ControlMode.ControlMode_ARROWZX) {
				if (FlxG.keys.justPressed.W || FlxG.keys.justPressed.A || FlxG.keys.justPressed.S || FlxG.keys.justPressed.D) {
					Stats.set_control_mode(ControlMode.ControlMode_WASDMOUSE);
					this.update_controls();
				}
			} else {
				if (
					FlxG.keys.justPressed.Z ||
					FlxG.keys.justPressed.X ||
					FlxG.keys.justPressed.LEFT ||
					FlxG.keys.justPressed.UP ||
					FlxG.keys.justPressed.RIGHT ||
					FlxG.keys.justPressed.DOWN
				) {
					Stats.set_control_mode(ControlMode.ControlMode_ARROWZX);
					this.update_controls();
				}
			}

			this._controls_arrowzx.alpha = 0.3;
			this._controls_wasdmouse.alpha = 0.3;
			if (Stats._control_mode === ControlMode.ControlMode_ARROWZX) {
				this._controls_arrowzx.alpha = 1;
			} else {
				this._controls_wasdmouse.alpha = 1;
			}
		}

		this._heart_t += 0.05;
		const sc = (Math.sin(this._heart_t) + 1) / 2 * 0.5 + 0.5;
		this._heart.scale.set(sc, sc);

		if (this._mode === TopStateMode.TopStateMode_Fadein_From_Game) {
			this._ui._fadeout.alpha -= 0.05;
			if (this._ui._fadeout.alpha <= 0) {
				this._mode = TopStateMode.TopStateMode_Gameplay;
			}
		} else if (this._mode === TopStateMode.TopStateMode_Fadeout_To_Game) {
			this._player.animation.play("stand");
			this._ui._fadeout.alpha += 0.05;
			if (this._ui._fadeout.alpha >= 1) {
				FlxG.switchState(new GameState());
			}
		} else if (this._mode === TopStateMode.TopStateMode_Fadeout_To_Next) {
			this._player.animation.play("stand");
			this._eat_target.animation.play("stand");

			this._ui.game_update();
			this._mom_speechbubble.visible = false;
			this._heart.visible = true;
			this._heart.x = this._eat_target.x + (this._player.x - this._eat_target.x) / 2;
			for (const i of this._particles.members) {
				if (i != null && i.alive) {
					i.game_update();
				}
			}
			if (this._particles.countLiving() > 0) return;

			this._ui._fadeout.alpha += 0.01;
			if (this._ui._fadeout.alpha >= 1) {
				Stats._stage++;
				Stats.set_stage_params();
				FlxG.switchState(new TopState());
			}
		} else if (this._mode === TopStateMode.TopStateMode_Gameplay) {
			this._ui.game_update();
			this._mom_speechbubble_fishreq.text = "x " + Stats._required_fish;

			for (const i of this._particles.members) {
				if (i != null && i.alive) {
					i.game_update();
				}
			}

			if (Util.move_left() && this._player.x > FlxG.width * 0.3) {
				this._player.x -= 5;
				this._player.flipX = false;
				this._player.animation.play("walk");
			} else if (Util.move_right() && this._player.x < FlxG.width * 0.675) {
				this._player.x += 5;
				this._player.flipX = true;
				this._player.animation.play("walk");
			} else if (this._player_barf_ct > 0) {
				this._player_barf_ct--;
				this._player.animation.play("barf");
			} else {
				this._player.animation.play("stand");
			}

			if (this._particles.countLiving() > 0) {
				this._eat_target.animation.play("barf");
			} else {
				this._eat_target.animation.play("stand");
			}
			this._feedct--;
			if (this._player.x < FlxG.width * 0.4) {
				this._mom_speechbubble.visible = true;

				if (Util.shoot() && this._feedct <= 0 && Stats._current_fish > 0 && Stats._required_fish > 0) {
					Util.sfx("sfx_jump.mp3");
					this._feedct = 4;
					const eat_target_offset = new FlxPoint(0, 0);
					if (Stats._stage === 0 || Stats._stage === 1) {
						eat_target_offset.x = 25;
						eat_target_offset.y = 10;
					} else if (Stats._stage === 2) {
						eat_target_offset.x = 15;
						eat_target_offset.y = 0;
					} else if (Stats._stage === 3) {
						eat_target_offset.x = 15;
						eat_target_offset.y = 0;
					}

					BarfFishParticle.cons_particle(this._particles).init(
						Util.flxpt(this._player.x, this._player.y),
						Util.flxpt2(this._eat_target.x + eat_target_offset.x, this._eat_target.y + eat_target_offset.y)
					);
					Stats._current_fish--;
					this._player_barf_ct = 10;
				}
			} else {
				this._mom_speechbubble.visible = false;
			}

			if (this._player.x > FlxG.width * 0.67) {
				this._mode = TopStateMode.TopStateMode_Fadeout_To_Game;
			}
		}
	}

	static cons_baby(x, y, g) {
		const rtv = new FlxSprite(x, y);
		rtv.loadGraphic(Assets.getBitmapData("assets/images/top/baby_anim.png"), true, 39, 52);
		rtv.animation.add("barf", [1, 2, 3, 2], 15, true);
		rtv.animation.add("stand", [0], 30, true);
		rtv.animation.play("stand");
		g.add(rtv);
		return rtv;
	}

	static cons_fledgling(x, y, g) {
		const rtv = new FlxSprite(x, y);
		rtv.loadGraphic(Assets.getBitmapData("assets/images/top/fledgling_anim.png"), true, 52, 87);
		rtv.animation.add("barf", [1, 2, 3, 2], 15, true);
		rtv.animation.add("stand", [0], 30, true);
		rtv.animation.play("stand");
		g.add(rtv);
		return rtv;
	}

	static cons_penguin_with_egg(x, y, g) {
		const rtv = new FlxSprite(x, y);
		rtv.loadGraphic(Assets.getBitmapData("assets/images/top/mom_anim.png"), true, 62, 94);
		rtv.animation.add("barf", [5, 6, 7, 6], 15, true);
		rtv.animation.add("stand", [4], 30, true);
		rtv.animation.play("stand");
		g.add(rtv);
		return rtv;
	}

	static cons_mom_penguin(x, y, g) {
		const rtv = new FlxSprite(x, y);
		rtv.loadGraphic(Assets.getBitmapData("assets/images/top/mom_anim.png"), true, 62, 94);
		rtv.animation.add("barf", [1, 2, 3, 2], 15, true);
		rtv.animation.add("stand", [0], 30, true);
		rtv.animation.play("stand");
		g.add(rtv);
		return rtv;
	}

	static cons_penguin(x, y, g) {
		const rtv = new FlxSprite(x, y);
		rtv.loadGraphic(Assets.getBitmapData("assets/images/top/player_anim.png"), true, 112, 130);
		rtv.animation.add("stand", [0], 30, true);
		rtv.animation.add("walk", [1, 2, 3, 2], 15, true);
		rtv.animation.add("barf", [18, 19, 20, 21], 15, true);
		rtv.animation.play("stand");
		g.add(rtv);
		return rtv;
	}

	fish_feed_anim_complete() {
		Stats._required_fish = Math.floor(Math.max(0, Stats._required_fish - 1));
		if (Stats._required_fish <= 0 && this._mode !== TopStateMode.TopStateMode_Fadeout_To_Next) {
			Util.sfx("sfx_goal.mp3");
			this._heart.x = this._eat_target.x + (this._player.x - this._eat_target.x) / 2;
			this._mode = TopStateMode.TopStateMode_Fadeout_To_Next;
			this._heart_t = 0;
		}
	}
}
