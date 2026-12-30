import { SaveManager } from "./flixel/SaveManager.js";

export const ControlMode_ARROWZX = "ControlMode_ARROWZX";
export const ControlMode_WASDMOUSE = "ControlMode_WASDMOUSE";

export const ControlMode = Object.freeze({
  ControlMode_ARROWZX,
  ControlMode_WASDMOUSE,
});

export class Stats {
  static _control_mode = SaveManager.getControlMode(ControlMode_ARROWZX);

  static _current_fish = 0;
  static _required_fish = 0;

  static _collected_fish = 0;

  static _current_lives = 0;
  static _max_energy = 100;
  static _current_energy = 0;

  static _stage = 0;

  static set_control_mode(mode) {
    Stats._control_mode = mode;
    SaveManager.setControlMode(mode);
  }

  static set_stage_params() {
    Stats._current_fish = 0;
    Stats._collected_fish = 0;
    Stats._current_energy = Stats._max_energy;
    Stats._current_lives = 5;

    if (Stats._stage === 0) {
      Stats._required_fish = 25;
    } else if (Stats._stage === 1) {
      Stats._required_fish = 60;
    } else if (Stats._stage === 2) {
      Stats._required_fish = 120;
    } else if (Stats._stage === 3) {
      Stats._required_fish = 140;
    } else {
      Stats._required_fish = 0;
    }
  }
}
