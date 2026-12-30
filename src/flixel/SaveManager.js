const KEY_CONTROL_MODE = "pingouin_shooter_control_mode";
const KEY_MUTED = "pingouin_shooter_muted";

export class SaveManager {
  static getControlMode(defaultValue = "ControlMode_ARROWZX") {
    try {
      const val = window.localStorage.getItem(KEY_CONTROL_MODE);
      if (val === "ControlMode_ARROWZX" || val === "ControlMode_WASDMOUSE") {
        return val;
      }
    } catch (_e) {
      // Ignore storage access errors (private mode, sandboxed iframe, etc.)
    }
    return defaultValue;
  }

  static setControlMode(mode) {
    try {
      window.localStorage.setItem(KEY_CONTROL_MODE, String(mode));
    } catch (_e) {
      // Ignore storage access errors
    }
  }

  static getMuted(defaultValue = false) {
    try {
      const val = window.localStorage.getItem(KEY_MUTED);
      if (val === "true") return true;
      if (val === "false") return false;
    } catch (_e) {
      // Ignore storage access errors
    }
    return defaultValue;
  }

  static setMuted(muted) {
    try {
      window.localStorage.setItem(KEY_MUTED, muted ? "true" : "false");
    } catch (_e) {
      // Ignore storage access errors
    }
  }
}
