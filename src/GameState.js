import { FlxG } from "./flixel/FlxG.js";
import { FlxSprite } from "./flixel/FlxSprite.js";
import { FlxState } from "./flixel/FlxState.js";
import { FlxGroup } from "./flixel/FlxGroup.js";
import { FlxVector } from "./flixel/FlxVector.js";
import { Assets } from "./flixel/Assets.js";
import { Stats } from "./Stats.js";
import { Util } from "./Util.js";
import { Bullet } from "./Bullet.js";
import { GamePlayer } from "./GamePlayer.js";
import { GameUI } from "./GameUI.js";
import { TopState } from "./TopState.js";
import { BgKelp } from "./bgdetail/BgKelp.js";
import { JellyfishEnemy } from "./enemy/JellyfishEnemy.js";
import { BigJellyfishEnemy } from "./enemy/BigJellyfishEnemy.js";
import { TunaEnemy } from "./enemy/TunaEnemy.js";
import { SealEnemy } from "./enemy/SealEnemy.js";
import { OrcaEnemy } from "./enemy/OrcaEnemy.js";
import { RotateFadeVelParticle } from "./particle/RotateFadeVelParticle.js";
import { GoldFishPickup } from "./pickup/GoldFishPickup.js";
import { EnergyUpPickup } from "./pickup/EnergyUpPickup.js";
import { OneUpPickup } from "./pickup/OneUpPickup.js";

export const GameStateMode = {
	GameStateMode_Gameplay: "GameStateMode_Gameplay",
	GameStateMode_Jump_Out: "GameStateMode_Jump_Out",
	GameStateMode_Jump_In: "GameStateMode_Jump_In",
	GameStateMode_Death_Fall: "GameStateMode_Death_Fall"
};

export class GameState extends FlxState {
	static instance = null;

	constructor() {
		super();
		this._bgkelps = new FlxGroup();

		this._player = null;
		this._player_bullets = new FlxGroup();
		this._enemies = new FlxGroup();
		this._enemy_bullets = new FlxGroup();
		this._particles = new FlxGroup();
		this._pickups = new FlxGroup();
		this._healthbars = new FlxGroup();

		this._ui = null;
		this._mode = GameStateMode.GameStateMode_Jump_In;

		this._player_shoot_sfx_ct = 0;
		this._ct = 0;

		this._next_1up = Util.float_random(30, 45);
		this._next_energyup = Util.float_random(15, 30);

		this._spawn_ct = 0;
		this._tuna_ct = 0;
		this._seal_ct = 0;
		this._orca_ct = 0;

		this._control_vec = new FlxVector();
	}

	create() {
		super.create();
		GameState.instance = this;

		Util.sfx("sfx_splash.mp3");

		if (Stats._stage === 0) {
			FlxG.sound.playMusic(Assets.getMusic("assets/music/bottom1.mp3"));
		} else if (Stats._stage === 1) {
			FlxG.sound.playMusic(Assets.getMusic("assets/music/bottom2.mp3"));
		} else if (Stats._stage === 2) {
			FlxG.sound.playMusic(Assets.getMusic("assets/music/bottom3.mp3"));
		} else {
			FlxG.sound.playMusic(Assets.getMusic("assets/music/bottom4.mp3"));
		}

		this.add(new FlxSprite(0, 0, Assets.getBitmapData("assets/images/bottom/bottom_bg_0.png")));
		this.add(this._bgkelps);
		this.add(new FlxSprite(0, 0, Assets.getBitmapData("assets/images/bottom/bottom_bg_1.png")));

		BgKelp.cons(this._bgkelps).init(0);
		BgKelp.cons(this._bgkelps).init(1);
		BgKelp.cons(this._bgkelps).init(2);

		this._player = new GamePlayer();
		this._player._x = FlxG.width * 0.5;
		this._player._y = FlxG.height * 0;
		this._player._vy = 15;
		this.add(this._player);

		this.add(this._player_bullets);
		this.add(this._enemies);
		this.add(this._healthbars);
		this.add(this._enemy_bullets);
		this.add(this._particles);
		this.add(this._pickups);

		const fg = new FlxSprite(0, 0, Assets.getBitmapData("assets/images/bottom/bottom_fg.png"));
		this.add(fg);

		this._ui = new GameUI();
		this.add(this._ui);

		this._mode = GameStateMode.GameStateMode_Jump_In;
		this._ui._fadeout.alpha = 1;
	}

	update() {
		super.update();
		this._ct++;
		this._player_shoot_sfx_ct--;

		if (this._mode === GameStateMode.GameStateMode_Jump_In) {
			this._player.game_update();
			this._player._y += this._player._vy;
			this._player._vy *= 0.95;
			this._ui._fadeout.alpha -= 0.05;
			this._ui.game_update();
			if (this._ui._fadeout.alpha <= 0) {
				this._mode = GameStateMode.GameStateMode_Gameplay;
			}
		} else if (this._mode === GameStateMode.GameStateMode_Jump_Out) {
			this._player.game_update();
			this._ui._fadeout.alpha += 0.05;
			this._player._vy *= 1.1;
			this._player._y += this._player._vy;
			this._player._vx = 0;
			if (this._ui._fadeout.alpha >= 1) {
				FlxG.switchState(new TopState());
			}
		} else if (this._mode === GameStateMode.GameStateMode_Death_Fall) {
			this._ui._fadeout.alpha += 0.05;
			this._player._body.angle += 15;
			this._player._y -= 5;
			for (const i of this._particles.members) {
				if (i != null && i.alive) {
					i.game_update();
				}
			}
			if (this._ui._fadeout.alpha >= 1) {
				Stats._current_lives--;
				if (Stats._current_lives <= 0) {
					Stats.set_stage_params();
					FlxG.switchState(new TopState());
				} else {
					this._player._x = FlxG.width * 0.5;
					this._player._y = FlxG.height * 0;
					this._player._vx = 0;
					this._player._vy = 15;
					this._player._dash_ct = 0;
					this._player.rotate_to(-90);
					this._player._body.angle = -90;

					this._enemy_bullets.kill();
					this._enemies.kill();
					this._player_bullets.kill();
					this._pickups.kill();
					this._particles.kill();

					this._enemy_bullets.revive();
					this._enemies.revive();
					this._player_bullets.revive();
					this._pickups.revive();
					this._particles.revive();

					this._mode = GameStateMode.GameStateMode_Jump_In;
				}
			}
		} else if (this._mode === GameStateMode.GameStateMode_Gameplay) {
			this.player_control();
			if (Util.shoot() && Stats._current_energy > 5) {
				Stats._current_energy -= 5;
				const v = this._player.get_bullet_facing(10);
				const spawn = this._player.get_bullet_spawn();
				Bullet.cons_bullet(this._player_bullets).init(spawn.x, spawn.y, v.x, v.y);
				if (this._player_shoot_sfx_ct <= 0) {
					Util.sfx("shoot_player.mp3", 0.3);
					this._player_shoot_sfx_ct = 2;
				}
			}
			if (Util.dash() && Stats._current_energy > 30) {
				Stats._current_energy -= 30;
				this._player._dash_ct = 15;
				Util.sfx("sfx_spin.mp3");

				const v = Util.normalized(
					Math.cos((this._player._angle + 90) * Util.DEG_TO_RAD),
					Math.sin((this._player._angle + 90) * Util.DEG_TO_RAD)
				);
				v.scaleBy(10);
				this._player._vx = v.x;
				this._player._vy = v.y;
				this._player._dash_vec.set(v.x, v.y);
			}
			if (this._player._dash_ct > 0) this._player._dash_ct--;

			Stats._current_energy = Math.floor(Math.min(Stats._max_energy, Stats._current_energy + 1));

			if (this._player._dash_ct > 0) {
				FlxG.overlap(this._enemy_bullets, this._player, (b, p) => {
					RotateFadeVelParticle.cons_particle(GameState.instance._particles).init(b.x, b.y).p_set_alpha(1, 0).p_set_scale(0.5);
					b.kill();
				});
			} else {
				FlxG.overlap(this._enemy_bullets, this._player._hitbox, (b, p) => {
					if (this._player._dash_ct <= 0) {
						this._mode = GameStateMode.GameStateMode_Death_Fall;
						Util.sfx("sfx_hit.mp3");
					}
					b.kill();
					RotateFadeVelParticle.cons_particle(GameState.instance._particles).init(b.x, b.y).p_set_alpha(1, 0);
				});
			}

			FlxG.overlap(this._player_bullets, this._enemies, (b, p) => {
				b.kill();
				p.hit();
				RotateFadeVelParticle.cons_particle(GameState.instance._particles).init(b.x, b.y).p_set_alpha(1, 0).p_set_scale(0.5);
				if (p.is_dead()) {
					p.death_effect();
					p.kill();
				}
			});

			FlxG.overlap(this._pickups, this._player._hitbox, (p, player) => {
				p.pickup_effect();
			});

			this._player.game_update();
			this._ui.game_update();
			for (const i of this._enemy_bullets.members) if (i != null && i.alive) i.game_update();
			for (const i of this._player_bullets.members) if (i != null && i.alive) i.game_update();
			for (const i of this._enemies.members) if (i != null && i.alive) i.game_update();
			for (const i of this._particles.members) if (i != null && i.alive) i.game_update();
			for (const i of this._pickups.members) if (i != null && i.alive) i.game_update();

			if (Stats._stage === 0) {
				this.stage_0_spawn();
			} else if (Stats._stage === 1) {
				this.stage_1_spawn();
			} else if (Stats._stage === 2) {
				this.stage_2_spawn();
			} else if (Stats._stage === 3) {
				this.stage_3_spawn();
			} else {
				this.stage_0_spawn();
			}
		}
	}

	do_1up(i) {
		if (Stats._current_lives <= 1) {
			this._next_1up -= 4;
		} else if (Stats._current_lives <= 3) {
			this._next_1up -= 2;
		} else {
			this._next_1up -= 1;
		}

		if (this._next_1up < 0) {
			this._next_1up = Util.float_random(35, 55);
			return true;
		}
		return false;
	}

	do_energyup(i) {
		this._next_energyup -= 1;
		if (this._next_energyup < 0) {
			this._next_energyup = Util.float_random(15, 30);
			return true;
		}
		return false;
	}

	stage_0_spawn() {
		this._spawn_ct++;
		if (Stats._collected_fish < 10) {
			if (this._enemies.countLiving() < 2 || (this._enemies.countLiving() < 8 && this._spawn_ct % 50 === 0)) {
				this.spawn_jellyfish();
			}
		} else {
			if (this._enemies.countLiving() < 2 || (this._enemies.countLiving() < 10 && this._spawn_ct % 50 === 0)) {
				if (!Util.flxgroup_contains_instanceof(this._enemies, BigJellyfishEnemy)) {
					this.spawn_bigjellyfish();
				}
				if (Util.float_random(0, 7) < 1) {
					this.spawn_bigjellyfish();
				} else {
					this.spawn_jellyfish();
				}
			}
		}
	}

	stage_1_spawn() {
		this._spawn_ct++;
		if (Stats._collected_fish < 6) {
			if (!Util.flxgroup_contains_instanceof(this._enemies, TunaEnemy)) {
				this.spawn_tuna();
			}
		} else if (Stats._collected_fish < 35) {
			if (Util.flxgroup_contains_instanceof(this._enemies, TunaEnemy)) {
				this._tuna_ct = 150;
			} else {
				this._tuna_ct--;
				if (this._tuna_ct <= 0) this.spawn_tuna();
			}
			if (this._enemies.countLiving() < 4 || (this._enemies.countLiving() < 12 && this._spawn_ct % 50 === 0)) {
				this.spawn_jellyfish();
			}
		} else {
			if (Util.flxgroup_contains_instanceof(this._enemies, TunaEnemy)) {
				this._tuna_ct = 150;
			} else {
				this._tuna_ct--;
				if (this._tuna_ct <= 0) this.spawn_tuna();
			}
			if (this._enemies.countLiving() < 2 || (this._enemies.countLiving() < 10 && this._spawn_ct % 50 === 0)) {
				if (!Util.flxgroup_contains_instanceof(this._enemies, BigJellyfishEnemy)) {
					this.spawn_bigjellyfish();
				}
				if (Util.float_random(0, 7) < 1) {
					this.spawn_bigjellyfish();
				} else {
					this.spawn_jellyfish();
				}
			}
		}
	}

	stage_2_spawn() {
		this._spawn_ct++;
		if (Stats._collected_fish < 10) {
			if (!Util.flxgroup_contains_instanceof(this._enemies, SealEnemy)) {
				this.spawn_seal();
			}
		} else if (Stats._collected_fish < 40) {
			if (this._enemies.countLiving() < 6 || (this._enemies.countLiving() < 9 && this._spawn_ct % 20 === 0)) {
				this.spawn_jellyfish();
			}
			if (Util.flxgroup_contains_instanceof(this._enemies, SealEnemy)) {
				this._seal_ct = 150;
			} else {
				this._seal_ct--;
				if (this._seal_ct <= 0) this.spawn_seal();
			}
		} else if (Stats._collected_fish < 80) {
			if (this._enemies.countLiving() < 6 || (this._enemies.countLiving() < 10 && this._spawn_ct % 20 === 0)) {
				this.spawn_jellyfish();
			}
			if (Util.flxgroup_contains_instanceof(this._enemies, TunaEnemy)) {
				this._tuna_ct = 250;
			} else {
				this._tuna_ct--;
				if (this._tuna_ct <= 0) this.spawn_tuna();
			}
			if (Util.flxgroup_contains_instanceof(this._enemies, SealEnemy)) {
				this._seal_ct = 200;
			} else {
				this._seal_ct--;
				if (this._seal_ct <= 0) this.spawn_seal();
			}
		} else {
			if (this._enemies.countLiving() < 6 || (this._enemies.countLiving() < 10 && this._spawn_ct % 20 === 0)) {
				if (Util.float_random(0, 7) < 1) {
					this.spawn_bigjellyfish();
				} else {
					this.spawn_jellyfish();
				}
			}
			if (Util.flxgroup_contains_instanceof(this._enemies, TunaEnemy)) {
				this._tuna_ct = 250;
			} else {
				this._tuna_ct--;
				if (this._tuna_ct <= 0) this.spawn_tuna();
			}
			if (Util.flxgroup_contains_instanceof(this._enemies, SealEnemy)) {
				this._seal_ct = 200;
			} else {
				this._seal_ct--;
				if (this._seal_ct <= 0) this.spawn_seal();
			}
		}
	}

	stage_3_spawn() {
		if (Stats._collected_fish < 15) {
			if (!Util.flxgroup_contains_instanceof(this._enemies, OrcaEnemy)) {
				this.spawn_orca();
			}
		} else if (Stats._collected_fish < 50) {
			if (Util.flxgroup_contains_instanceof(this._enemies, OrcaEnemy)) {
				this._orca_ct = 400;
			} else {
				this._orca_ct--;
				if (this._orca_ct <= 0) this.spawn_orca();
			}
			if (Util.flxgroup_contains_instanceof(this._enemies, TunaEnemy)) {
				this._tuna_ct = 250;
			} else {
				this._tuna_ct--;
				if (this._tuna_ct <= 0) this.spawn_tuna();
			}
			if (this._enemies.countLiving() < 6 || (this._enemies.countLiving() < 8 && this._spawn_ct % 40 === 0)) {
				this.spawn_jellyfish();
			}
		} else if (Stats._collected_fish < 100) {
			if (Util.flxgroup_contains_instanceof(this._enemies, OrcaEnemy)) {
				this._orca_ct = 500;
			} else {
				this._orca_ct--;
				if (this._orca_ct <= 0) this.spawn_orca();
			}
			if (Util.flxgroup_contains_instanceof(this._enemies, SealEnemy)) {
				this._seal_ct = 325;
			} else {
				this._seal_ct--;
				if (this._seal_ct <= 0) this.spawn_seal();
			}
			if (Util.flxgroup_contains_instanceof(this._enemies, TunaEnemy)) {
				this._tuna_ct = 350;
			} else {
				this._tuna_ct--;
				if (this._tuna_ct <= 0) this.spawn_tuna();
			}
			if (this._enemies.countLiving() < 6 || (this._enemies.countLiving() < 10 && this._spawn_ct % 40 === 0)) {
				this.spawn_jellyfish();
			}
		} else {
			if (Util.flxgroup_contains_instanceof(this._enemies, OrcaEnemy)) {
				this._orca_ct = 500;
			} else {
				this._orca_ct--;
				if (this._orca_ct <= 0) this.spawn_orca();
			}
			if (Util.flxgroup_contains_instanceof(this._enemies, SealEnemy)) {
				this._seal_ct = 400;
			} else {
				this._seal_ct--;
				if (this._seal_ct <= 0) this.spawn_seal();
			}
			if (Util.flxgroup_contains_instanceof(this._enemies, TunaEnemy)) {
				this._tuna_ct = 325;
			} else {
				this._tuna_ct--;
				if (this._tuna_ct <= 0) this.spawn_tuna();
			}
			if (this._enemies.countLiving() < 6 || (this._enemies.countLiving() < 10 && this._spawn_ct % 40 === 0)) {
				if (Util.float_random(0, 8) < 1) {
					this.spawn_bigjellyfish();
				} else {
					this.spawn_jellyfish();
				}
			}
		}
	}

	spawn_orca() {
		if (Util.float_random(0, 2) < 1) {
			OrcaEnemy.cons(this._enemies).init(-150, Util.float_random(100, FlxG.height - 100), 1);
		} else {
			OrcaEnemy.cons(this._enemies).init(FlxG.width + 150, Util.float_random(100, FlxG.height - 100), -1);
		}
	}

	spawn_seal() {
		if (Util.float_random(0, 2) < 1) {
			SealEnemy.cons(this._enemies).init(-150, Util.float_random(50, FlxG.height - 50), 1);
		} else {
			SealEnemy.cons(this._enemies).init(FlxG.width + 150, Util.float_random(50, FlxG.height - 50), -1);
		}
	}

	spawn_jellyfish() {
		if (Util.float_random(0, 2) < 1) {
			JellyfishEnemy.cons(this._enemies).init(0, Util.float_random(50, FlxG.height - 50), 1);
		} else {
			JellyfishEnemy.cons(this._enemies).init(FlxG.width, Util.float_random(50, FlxG.height - 50), -1);
		}
	}

	spawn_bigjellyfish() {
		if (Util.float_random(0, 2) < 1) {
			BigJellyfishEnemy.cons(this._enemies).init(0, Util.float_random(50, FlxG.height - 50), 1);
		} else {
			BigJellyfishEnemy.cons(this._enemies).init(FlxG.width, Util.float_random(50, FlxG.height - 50), -1);
		}
	}

	spawn_tuna() {
		const rnd = Util.float_random(0, 4);
		if (rnd < 1) {
			TunaEnemy.cons(this._enemies).init(0, Util.float_random(50, 100), 1, 1);
		} else if (rnd < 2) {
			TunaEnemy.cons(this._enemies).init(0, Util.float_random(400, 450), 1, -1);
		} else if (rnd < 3) {
			TunaEnemy.cons(this._enemies).init(FlxG.width, Util.float_random(50, 100), -1, 1);
		} else {
			TunaEnemy.cons(this._enemies).init(FlxG.width, Util.float_random(400, 450), -1, -1);
		}
	}

	spawn_enemy(type) {
		switch (type) {
			case "jellyfish":
				this.spawn_jellyfish();
				return true;
			case "bigjellyfish":
				this.spawn_bigjellyfish();
				return true;
			case "tuna":
				this.spawn_tuna();
				return true;
			case "seal":
				this.spawn_seal();
				return true;
			case "orca":
				this.spawn_orca();
				return true;
			default:
				return false;
		}
	}

	spawn_pickup(type, x = FlxG.width * 0.5, y = FlxG.height * 0.5) {
		switch (type) {
			case "goldfish":
				GoldFishPickup.cons(this._pickups).init(x, y);
				return true;
			case "energyup":
				EnergyUpPickup.cons(this._pickups).init(x, y);
				return true;
			case "1up":
				OneUpPickup.cons(this._pickups).init(x, y);
				return true;
			default:
				return false;
		}
	}

	player_control() {
		this._control_vec.x = 0;
		this._control_vec.y = 0;
		let useAnalog = false;
		if (FlxG.touch.active && (FlxG.touch.moveX !== 0 || FlxG.touch.moveY !== 0)) {
			this._control_vec.x = FlxG.touch.moveX;
			this._control_vec.y = FlxG.touch.moveY;
			useAnalog = true;
		} else {
			if (Util.move_left()) {
				this._control_vec.x = -1;
			}
			if (Util.move_right()) {
				this._control_vec.x = 1;
			}
			if (Util.move_up()) {
				this._control_vec.y = -1;
			}
			if (Util.move_down()) {
				this._control_vec.y = 1;
			}
		}
		if (this._player._dash_ct > 0 && !this._control_vec.isZero()) {
			if (useAnalog) {
				const mag = Math.min(1, Math.hypot(this._control_vec.x, this._control_vec.y));
				this._control_vec.normalize().scale(3 * mag);
			} else {
				this._control_vec.normalize().scale(3);
			}
			this._player._vx = this._player._dash_vec.x + this._control_vec.x;
			this._player._vy = this._player._dash_vec.y + this._control_vec.y;
		} else if (!this._control_vec.isZero()) {
			const speed = Util.focus() ? 2 : 5;
			if (useAnalog) {
				const mag = Math.min(1, Math.hypot(this._control_vec.x, this._control_vec.y));
				this._control_vec.normalize().scale(speed * mag);
			} else {
				this._control_vec.normalize().scale(speed);
			}

			this._player._vx = this._control_vec.x;
			this._player._vy = this._control_vec.y;
		}

		const mv = Util.normalized(1, 0);

		if (this._player._x < 150) {
			mv.x = ((150 - this._player._x) / 150) * 5;
		} else if (this._player._x > 850) {
			mv.x = -((this._player._x - 850) / 150) * 5;
		} else {
			mv.x = 0;
		}
		this._player._vx += mv.x;
		this._player._vy += mv.y;

		this._player._x += this._player._vx;
		this._player._y += this._player._vy;

		if (this._player._y > 450) {
			this._player._y = 450;
			this._player._vy = 0;
		} else if (this._player._y < 10) {
			if (this._player._x > 440 && this._player._x < 550) {
				this._mode = GameStateMode.GameStateMode_Jump_Out;
				return;
			}
			this._player._y = 10;
			this._player._vy = 0;
		}

		if (this._player._x < 150 || this._player._x > 850) {
			this._player._vx *= 0.5;
			this._player._vy *= 0.5;
		} else {
			this._player._vx *= 0.95;
			this._player._vy *= 0.95;
		}
	}
}
