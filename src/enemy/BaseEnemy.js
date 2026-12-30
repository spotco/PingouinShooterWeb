import { FlxSprite } from "../flixel/FlxSprite.js";
import { FlxBar } from "../flixel/FlxBar.js";
import { GameState } from "../GameState.js";

export class BaseEnemy extends FlxSprite {
	constructor() {
		super();
		this._healthbar = null;
	}

	hit() {
		this.health--;
		if (this.health > 0 && this._healthbar == null) {
			this._healthbar = new FlxBar(0, 0, FlxBar.FILL_LEFT_TO_RIGHT, 30, 4, this, "health", 0, this.health + 1);
			GameState.instance._healthbars.add(this._healthbar);
		}
	}

	kill() {
		super.kill();
		if (this._healthbar != null && GameState.instance != null) {
			GameState.instance._healthbars.remove(this._healthbar);
		}
		this._healthbar = null;
	}

	is_dead() {
		return this.health <= 0;
	}

	death_effect() {}

	game_update() {
		if (this._healthbar != null) {
			this.track_healthbar();
		}
	}

	track_healthbar() {
		this._healthbar.trackParent(0, 0);
	}
}
