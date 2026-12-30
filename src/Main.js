import { FlxG } from "./flixel/FlxG.js";
import { Assets } from "./flixel/Assets.js";
import { Stats } from "./Stats.js";
import { TopState } from "./TopState.js";
import { GameState } from "./GameState.js";
import { GameEndState } from "./GameEndState.js";

function drawLoadingScreen(ctx, width, height, ratio) {
	ctx.save();
	ctx.fillStyle = "#0a1c33";
	ctx.fillRect(0, 0, width, height);

	ctx.fillStyle = "#e6f4ff";
	ctx.font = "bold 24px monospace";
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillText("PINGOUIN SHOOTER", width / 2, height / 2 - 48);

	ctx.fillStyle = "#9ecae8";
	ctx.font = "14px monospace";
	const pct = Math.round(Math.max(0, Math.min(1, ratio)) * 100);
	ctx.fillText("Loading assets... " + pct + "%", width / 2, height / 2 - 14);

	const barW = 360;
	const barH = 18;
	const bx = (width - barW) / 2;
	const by = height / 2 + 12;

	ctx.strokeStyle = "#7cc4f5";
	ctx.lineWidth = 2;
	ctx.strokeRect(bx, by, barW, barH);

	ctx.fillStyle = "#4fc3f7";
	const clamped = Math.max(0, Math.min(1, Number.isFinite(ratio) ? ratio : 0));
	ctx.fillRect(bx + 2, by + 2, (barW - 4) * clamped, barH - 4);
	ctx.restore();
}

function wireMuteButton() {
	const muteBtn = document.getElementById("mute-button");
	if (!muteBtn) return;

	const syncLabel = () => {
		const isMuted = Boolean(FlxG.sound.muted);
		muteBtn.setAttribute("aria-pressed", isMuted ? "true" : "false");
		muteBtn.textContent = isMuted ? "Unmute" : "Mute";
	};

	syncLabel();
	muteBtn.addEventListener("click", () => {
		FlxG.sound.toggleMute();
		syncLabel();
		muteBtn.blur();
	});
}

function installDebugHook() {
	window.__GAME_DEBUG__ = {
		getState() {
			const s = FlxG.state;
			const stateName = s && s.constructor ? s.constructor.name : null;
			const mode = s != null && "_mode" in s ? s._mode : null;

			let playerPos = null;
			let counts = {};

			if (s instanceof GameState) {
				if (s._player) {
					playerPos = { x: s._player._x, y: s._player._y };
				}
				counts = {
					enemies: s._enemies ? s._enemies.countLiving() : 0,
					enemyBullets: s._enemy_bullets ? s._enemy_bullets.countLiving() : 0,
					playerBullets: s._player_bullets ? s._player_bullets.countLiving() : 0,
					pickups: s._pickups ? s._pickups.countLiving() : 0,
					particles: s._particles ? s._particles.countLiving() : 0,
					healthbars: s._healthbars ? s._healthbars.countLiving() : 0
				};
			} else if (s instanceof TopState) {
				if (s._player) {
					playerPos = { x: s._player.x, y: s._player.y };
				}
				counts = {
					particles: s._particles ? s._particles.countLiving() : 0,
					topPenguins: s._top_penguins ? s._top_penguins.countLiving() : 0
				};
			} else if (s instanceof GameEndState) {
				if (s._player) {
					playerPos = { x: s._player.x, y: s._player.y };
				}
			}

			return {
				stateName,
				mode,
				stage: Stats._stage,
				currentFish: Stats._current_fish,
				requiredFish: Stats._required_fish,
				collectedFish: Stats._collected_fish,
				lives: Stats._current_lives,
				energy: Stats._current_energy,
				maxEnergy: Stats._max_energy,
				controlMode: Stats._control_mode,
				playerPos,
				counts,
				frameCount: FlxG.frameCount,
				audioUnlocked: Boolean(FlxG.sound.unlocked ?? FlxG.sound._unlocked),
				muted: FlxG.sound.muted
			};
		},

		setStage(stage) {
			Stats._stage = stage;
			Stats.set_stage_params();
			FlxG.switchState(stage >= 4 ? new GameEndState() : new TopState());
		},

		enterGameState(stage = Stats._stage) {
			Stats._stage = stage;
			Stats.set_stage_params();
			FlxG.switchState(new GameState());
		},

		giveFish(n) {
			Stats._current_fish = n;
			Stats._collected_fish = n;
		},

		setLives(n) {
			Stats._current_lives = n;
		},

		setControlMode(mode) {
			Stats.set_control_mode(mode);
			if (FlxG.state instanceof TopState) {
				FlxG.state.update_controls();
			}
		},

		spawnEnemy(type) {
			if (FlxG.state instanceof GameState) {
				return FlxG.state.spawn_enemy(type);
			}
			return false;
		},

		spawnPickup(type, x, y) {
			if (FlxG.state instanceof GameState) {
				return FlxG.state.spawn_pickup(type, x, y);
			}
			return false;
		}
	};
}

async function boot() {
	const canvas = document.getElementById("game-canvas");
	if (!canvas) {
		throw new Error("Missing #game-canvas element");
	}
	const ctx = canvas.getContext("2d");

	drawLoadingScreen(ctx, canvas.width, canvas.height, 0);

	await Assets.preloadAll((a, b) => {
		const ratio = typeof b === "number" && b > 0 ? a / b : typeof a === "number" ? a : 0;
		drawLoadingScreen(ctx, canvas.width, canvas.height, ratio);
	});

	Stats._stage = 0;
	Stats.set_stage_params();

	FlxG.init(canvas, new TopState());
	wireMuteButton();
	installDebugHook();
}

if (document.readyState === "loading") {
	document.addEventListener("DOMContentLoaded", () => {
		boot().catch((err) => console.error("Failed to boot Pingouin Shooter:", err));
	});
} else {
	boot().catch((err) => console.error("Failed to boot Pingouin Shooter:", err));
}
