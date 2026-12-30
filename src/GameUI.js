import { FlxG } from "./flixel/FlxG.js";
import { FlxSprite } from "./flixel/FlxSprite.js";
import { FlxGroup } from "./flixel/FlxGroup.js";
import { FlxText } from "./flixel/FlxText.js";
import { Stats } from "./Stats.js";

export class GameUI extends FlxGroup {
	constructor() {
		super();
		this._fadeout = new FlxSprite();
		this._fadeout.makeGraphic(FlxG.width, FlxG.height, 0xFF000000);
		this._fadeout.alpha = 0;
		this.add(this._fadeout);

		this._items_disp = new FlxGroup();
		this.add(this._items_disp);

		const items_disp_bg = new FlxSprite();
		items_disp_bg.makeGraphic(160, 50, 0x99666666);
		items_disp_bg.x = 10;
		items_disp_bg.y = 10;
		this._items_disp.add(items_disp_bg);

		this._fish_disp = new FlxText(15, 15, 0, "", 15);
		this._items_disp.add(this._fish_disp);

		this._lives_disp = new FlxText(15, 32.5, 0, "", 15);
		this._items_disp.add(this._lives_disp);

		const energy_disp_bg = new FlxSprite();
		energy_disp_bg.makeGraphic(300, 60, 0x99666666);
		energy_disp_bg.x = 10;
		energy_disp_bg.y = 460;
		this._items_disp.add(energy_disp_bg);

		this._energy_disp = new FlxText(15, 465, 0, "", 24);
		this._items_disp.add(this._energy_disp);

		this.game_update();
	}

	game_update() {
		this._fish_disp.text = "Fish: " + Stats._current_fish + "/" + Stats._required_fish;
		if (Stats._current_fish >= Stats._required_fish) {
			this._fish_disp.color = 0xFF00FF00;
		} else {
			this._fish_disp.color = 0xFFFFFFFF;
		}

		this._lives_disp.text = "Lives: " + Stats._current_lives;
		this._energy_disp.text = "Energy: " + Stats._current_energy + "/" + Stats._max_energy;
		if (Stats._current_energy < 30) {
			this._energy_disp.color = 0xFFFF0000;
		} else if (Stats._current_energy < 50) {
			this._energy_disp.color = 0xFFFFFF00;
		} else {
			this._energy_disp.color = 0xFFFFFFFF;
		}
	}
}
