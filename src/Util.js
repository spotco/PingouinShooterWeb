import { FlxG } from "./flixel/FlxG.js";
import { FlxPoint } from "./flixel/FlxPoint.js";
import { FlxText } from "./flixel/FlxText.js";
import { Vector3D } from "./flixel/Vector3D.js";
import { Stats, ControlMode_ARROWZX } from "./Stats.js";

export class Util {
  static DEG_TO_RAD = Math.PI / 180;
  static RAD_TO_DEG = 180 / Math.PI;
  static Z_VEC = new Vector3D(0, 0, 1);
  static FLXPT_ZERO = new FlxPoint(0, 0);

  static move_left() {
    if (FlxG.touch.active && FlxG.touch.moveX < -0.2) return true;
    return Stats._control_mode === ControlMode_ARROWZX
      ? FlxG.keys.pressed.LEFT
      : FlxG.keys.pressed.A;
  }

  static move_right() {
    if (FlxG.touch.active && FlxG.touch.moveX > 0.2) return true;
    return Stats._control_mode === ControlMode_ARROWZX
      ? FlxG.keys.pressed.RIGHT
      : FlxG.keys.pressed.D;
  }

  static move_up() {
    if (FlxG.touch.active && FlxG.touch.moveY < -0.2) return true;
    return Stats._control_mode === ControlMode_ARROWZX
      ? FlxG.keys.pressed.UP
      : FlxG.keys.pressed.W;
  }

  static move_down() {
    if (FlxG.touch.active && FlxG.touch.moveY > 0.2) return true;
    return Stats._control_mode === ControlMode_ARROWZX
      ? FlxG.keys.pressed.DOWN
      : FlxG.keys.pressed.S;
  }

  static focus() {
    return FlxG.keys.pressed.SHIFT || (FlxG.touch.active && FlxG.touch.focus);
  }

  static shoot() {
    if (FlxG.touch.active && FlxG.touch.shoot) return true;
    return Stats._control_mode === ControlMode_ARROWZX
      ? FlxG.keys.pressed.Z
      : FlxG.mouse.pressed;
  }

  static dash() {
    if (FlxG.touch.active && FlxG.touch.justPressedDash) return true;
    return Stats._control_mode === ControlMode_ARROWZX
      ? FlxG.keys.justPressed.X
      : FlxG.mouse.justPressedRight;
  }

  static sfx(str, vol = 1) {
    FlxG.sound.play("assets/sounds/" + str, vol);
  }

  static flxgroup_contains_instanceof(f, c) {
    for (let idx = 0; idx < f.members.length; idx++) {
      const i = f.members[idx];
      if (i && i.alive && i.exists && i.constructor === c) {
        return true;
      }
    }
    return false;
  }

  static flxgroup_count_of(f, c) {
    let rtv = 0;
    for (let idx = 0; idx < f.members.length; idx++) {
      const i = f.members[idx];
      if (i && i.alive && i.exists && i.constructor === c) {
        rtv++;
      }
    }
    return rtv;
  }

  static lerp_deg(src, dest, amt) {
    const shortest_angle = ((((dest - src) % 360) + 540) % 360) - 180;
    return shortest_angle * amt;
  }

  static _lerp = new FlxPoint(0, 0);
  static lerp_pos(a, b, t) {
    Util._lerp.x = Util.lerp(a.x, b.x, t);
    Util._lerp.y = Util.lerp(a.y, b.y, t);
    return Util._lerp;
  }

  static drp_pos(a, b, div) {
    Util._lerp.x = Util.drp(a.x, b.x, div);
    Util._lerp.y = Util.drp(a.y, b.y, div);
    return Util._lerp;
  }

  static drp(a, b, div) {
    return a + (b - a) / div;
  }

  static lerp(a, b, t) {
    return a + (b - a) * t;
  }

  static float_random(min, max) {
    return min + Math.random() * (max - min);
  }

  static int_random(min, max) {
    return Math.floor(Util.float_random(min, max));
  }

  static pt_dist(x_0, y_0, x_1, y_1) {
    return Math.sqrt(Math.pow(x_1 - x_0, 2) + Math.pow(y_1 - y_0, 2));
  }

  static cons_text(x, y, text, color = 0xff000000, font_size = 8) {
    const rtv = new FlxText(x, y, 0, text, font_size);
    rtv.color = color;
    return rtv;
  }

  static _normalized = new Vector3D();
  static normalized(x, y) {
    Util._normalized.x = x;
    Util._normalized.y = y;
    Util._normalized.z = 0;
    Util._normalized.normalize();
    return Util._normalized;
  }

  static _copy = new Vector3D();
  static copy(v) {
    Util._copy.x = v.x;
    Util._copy.y = v.y;
    Util._copy.z = v.z;
    return Util._copy;
  }

  static _flxpt = new FlxPoint();
  static flxpt(x, y) {
    Util._flxpt.x = x;
    Util._flxpt.y = y;
    return Util._flxpt;
  }

  static _flxpt2 = new FlxPoint();
  static flxpt2(x, y) {
    Util._flxpt2.x = x;
    Util._flxpt2.y = y;
    return Util._flxpt2;
  }
}
