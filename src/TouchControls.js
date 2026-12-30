import { FlxG } from "./flixel/FlxG.js";

const JOY_DEADZONE = 0.12;

export class TouchControls {
  static _initialized = false;
  static _joyTouchId = null;
  static _joyCenterX = 0;
  static _joyCenterY = 0;
  static _joyMaxRadius = 48;

  static _shootIds = new Set();
  static _dashIds = new Set();
  static _focusIds = new Set();

  static _joystickEl = null;
  static _joyBaseEl = null;
  static _joyKnobEl = null;
  static _shootBtn = null;
  static _dashBtn = null;
  static _focusBtn = null;
  static _canvas = null;

  static init() {
    if (TouchControls._initialized) return;
    TouchControls._initialized = true;

    TouchControls._joystickEl = document.getElementById("touch-joystick");
    TouchControls._joyBaseEl = document.getElementById("touch-joystick-base");
    TouchControls._joyKnobEl = document.getElementById("touch-joystick-knob");
    TouchControls._shootBtn = document.getElementById("btn-shoot");
    TouchControls._dashBtn = document.getElementById("btn-dash");
    TouchControls._focusBtn = document.getElementById("btn-focus");
    TouchControls._canvas = document.getElementById("game-canvas");

    FlxG._onTouchFocusReset = () => TouchControls.setFocus(false);
    FlxG._onTouchReset = () => TouchControls.resetAll();

    TouchControls._bindEvents();

    const hasCoarsePointer =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: coarse)").matches;
    const hasTouchPoints =
      typeof navigator !== "undefined" && (navigator.maxTouchPoints || 0) > 0;

    if (hasCoarsePointer || hasTouchPoints) {
      TouchControls.activate();
    }
  }

  static activate() {
    FlxG._lastTouchTime = performance.now();
    if (!FlxG.touch.active) {
      FlxG.touch.active = true;
      if (document.body) {
        document.body.classList.add("touch-active");
      }
      if (FlxG.state && typeof FlxG.state.update_controls === "function") {
        FlxG.state.update_controls();
      }
    }
  }

  static setFocus(enabled) {
    FlxG.touch.focus = Boolean(enabled);
    if (TouchControls._focusBtn) {
      TouchControls._focusBtn.classList.toggle("toggled", FlxG.touch.focus);
      TouchControls._focusBtn.setAttribute(
        "aria-pressed",
        FlxG.touch.focus ? "true" : "false"
      );
    }
  }

  static resetAll() {
    TouchControls._joyTouchId = null;
    TouchControls._shootIds.clear();
    TouchControls._dashIds.clear();
    TouchControls._focusIds.clear();

    FlxG.touch.moveX = 0;
    FlxG.touch.moveY = 0;
    FlxG.touch.shoot = false;
    FlxG.touch.justPressedShoot = false;
    FlxG.touch.dash = false;
    FlxG.touch.justPressedDash = false;
    FlxG.touch.justTappedCanvas = false;

    if (TouchControls._joyKnobEl) {
      TouchControls._joyKnobEl.style.transform = "translate3d(0px, 0px, 0px)";
    }
    if (TouchControls._joystickEl) {
      TouchControls._joystickEl.classList.remove("pressed");
    }
    if (TouchControls._shootBtn) {
      TouchControls._shootBtn.classList.remove("active");
    }
    if (TouchControls._dashBtn) {
      TouchControls._dashBtn.classList.remove("active");
    }
    if (TouchControls._focusBtn) {
      TouchControls._focusBtn.classList.remove("active");
    }
  }

  static _shouldHandlePointer(e) {
    if (e.pointerType !== "touch") return false;
    const nativeTouch = "ontouchstart" in window;
    return !e.isTrusted || !nativeTouch;
  }

  static _startJoystick(id, clientX, clientY) {
    if (TouchControls._joyTouchId !== null) return;
    TouchControls._joyTouchId = id;

    if (TouchControls._joyBaseEl) {
      const rect = TouchControls._joyBaseEl.getBoundingClientRect();
      TouchControls._joyCenterX = rect.left + rect.width * 0.5;
      TouchControls._joyCenterY = rect.top + rect.height * 0.5;
      TouchControls._joyMaxRadius = Math.max(24, rect.width * 0.42);
    }

    if (TouchControls._joystickEl) {
      TouchControls._joystickEl.classList.add("pressed");
    }

    TouchControls._updateJoystick(clientX, clientY);
  }

  static _updateJoystick(clientX, clientY) {
    const dx = clientX - TouchControls._joyCenterX;
    const dy = clientY - TouchControls._joyCenterY;
    const dist = Math.hypot(dx, dy);
    const maxR = Math.max(1, TouchControls._joyMaxRadius);
    const clampedDist = Math.min(dist, maxR);

    const knobX = dist > 0 ? (dx / dist) * clampedDist : 0;
    const knobY = dist > 0 ? (dy / dist) * clampedDist : 0;

    if (TouchControls._joyKnobEl) {
      TouchControls._joyKnobEl.style.transform = `translate3d(${knobX.toFixed(1)}px, ${knobY.toFixed(1)}px, 0px)`;
    }

    const mag = Math.min(1, dist / maxR);
    if (mag < JOY_DEADZONE || dist === 0) {
      FlxG.touch.moveX = 0;
      FlxG.touch.moveY = 0;
    } else {
      const scaled = (mag - JOY_DEADZONE) / (1 - JOY_DEADZONE);
      FlxG.touch.moveX = (dx / dist) * scaled;
      FlxG.touch.moveY = (dy / dist) * scaled;
    }
  }

  static _endJoystick(id) {
    if (TouchControls._joyTouchId !== id) return;
    TouchControls._joyTouchId = null;
    FlxG.touch.moveX = 0;
    FlxG.touch.moveY = 0;

    if (TouchControls._joyKnobEl) {
      TouchControls._joyKnobEl.style.transform = "translate3d(0px, 0px, 0px)";
    }
    if (TouchControls._joystickEl) {
      TouchControls._joystickEl.classList.remove("pressed");
    }
  }

  static _startShoot(id) {
    const wasPressed = TouchControls._shootIds.size > 0;
    TouchControls._shootIds.add(id);
    FlxG.touch.shoot = true;
    if (!wasPressed) {
      FlxG.touch.justPressedShoot = true;
    }
    if (TouchControls._shootBtn) {
      TouchControls._shootBtn.classList.add("active");
    }
  }

  static _endShoot(id) {
    if (!TouchControls._shootIds.delete(id)) return;
    if (TouchControls._shootIds.size === 0) {
      FlxG.touch.shoot = false;
      if (TouchControls._shootBtn) {
        TouchControls._shootBtn.classList.remove("active");
      }
    }
  }

  static _startDash(id) {
    const wasPressed = TouchControls._dashIds.size > 0;
    TouchControls._dashIds.add(id);
    FlxG.touch.dash = true;
    if (!wasPressed) {
      FlxG.touch.justPressedDash = true;
    }
    if (TouchControls._dashBtn) {
      TouchControls._dashBtn.classList.add("active");
    }
  }

  static _endDash(id) {
    if (!TouchControls._dashIds.delete(id)) return;
    if (TouchControls._dashIds.size === 0) {
      FlxG.touch.dash = false;
      if (TouchControls._dashBtn) {
        TouchControls._dashBtn.classList.remove("active");
      }
    }
  }

  static _startFocus(id) {
    const wasPressed = TouchControls._focusIds.size > 0;
    TouchControls._focusIds.add(id);
    if (!wasPressed) {
      TouchControls.setFocus(!FlxG.touch.focus);
    }
    if (TouchControls._focusBtn) {
      TouchControls._focusBtn.classList.add("active");
    }
  }

  static _endFocus(id) {
    if (!TouchControls._focusIds.delete(id)) return;
    if (TouchControls._focusIds.size === 0 && TouchControls._focusBtn) {
      TouchControls._focusBtn.classList.remove("active");
    }
  }

  static _releaseId(id) {
    TouchControls._endJoystick(id);
    TouchControls._endShoot(id);
    TouchControls._endDash(id);
    TouchControls._endFocus(id);
  }

  static _bindEvents() {
    window.addEventListener(
      "touchstart",
      () => {
        TouchControls.activate();
      },
      { capture: true, passive: true }
    );

    if (TouchControls._canvas) {
      TouchControls._canvas.addEventListener(
        "touchstart",
        (e) => {
          e.preventDefault();
          TouchControls.activate();
          FlxG.sound.unlock();
          FlxG.touch.justTappedCanvas = true;
        },
        { passive: false }
      );

      TouchControls._canvas.addEventListener("pointerdown", (e) => {
        if (!TouchControls._shouldHandlePointer(e)) return;
        e.preventDefault();
        TouchControls.activate();
        FlxG.sound.unlock();
        FlxG.touch.justTappedCanvas = true;
      });
    }

    if (TouchControls._joystickEl) {
      TouchControls._joystickEl.addEventListener(
        "touchstart",
        (e) => {
          e.preventDefault();
          TouchControls.activate();
          FlxG.sound.unlock();
          for (let i = 0; i < e.changedTouches.length; i++) {
            const t = e.changedTouches[i];
            TouchControls._startJoystick(`t:${t.identifier}`, t.clientX, t.clientY);
          }
        },
        { passive: false }
      );

      TouchControls._joystickEl.addEventListener("pointerdown", (e) => {
        if (!TouchControls._shouldHandlePointer(e)) return;
        e.preventDefault();
        TouchControls.activate();
        FlxG.sound.unlock();
        TouchControls._startJoystick(`p:${e.pointerId}`, e.clientX, e.clientY);
      });
    }

    if (TouchControls._shootBtn) {
      TouchControls._shootBtn.addEventListener(
        "touchstart",
        (e) => {
          e.preventDefault();
          TouchControls.activate();
          FlxG.sound.unlock();
          for (let i = 0; i < e.changedTouches.length; i++) {
            TouchControls._startShoot(`t:${e.changedTouches[i].identifier}`);
          }
        },
        { passive: false }
      );

      TouchControls._shootBtn.addEventListener("pointerdown", (e) => {
        if (!TouchControls._shouldHandlePointer(e)) return;
        e.preventDefault();
        TouchControls.activate();
        FlxG.sound.unlock();
        TouchControls._startShoot(`p:${e.pointerId}`);
      });
    }

    if (TouchControls._dashBtn) {
      TouchControls._dashBtn.addEventListener(
        "touchstart",
        (e) => {
          e.preventDefault();
          TouchControls.activate();
          FlxG.sound.unlock();
          for (let i = 0; i < e.changedTouches.length; i++) {
            TouchControls._startDash(`t:${e.changedTouches[i].identifier}`);
          }
        },
        { passive: false }
      );

      TouchControls._dashBtn.addEventListener("pointerdown", (e) => {
        if (!TouchControls._shouldHandlePointer(e)) return;
        e.preventDefault();
        TouchControls.activate();
        FlxG.sound.unlock();
        TouchControls._startDash(`p:${e.pointerId}`);
      });
    }

    if (TouchControls._focusBtn) {
      TouchControls._focusBtn.addEventListener(
        "touchstart",
        (e) => {
          e.preventDefault();
          TouchControls.activate();
          FlxG.sound.unlock();
          for (let i = 0; i < e.changedTouches.length; i++) {
            TouchControls._startFocus(`t:${e.changedTouches[i].identifier}`);
          }
        },
        { passive: false }
      );

      TouchControls._focusBtn.addEventListener("pointerdown", (e) => {
        if (!TouchControls._shouldHandlePointer(e)) return;
        e.preventDefault();
        TouchControls.activate();
        FlxG.sound.unlock();
        TouchControls._startFocus(`p:${e.pointerId}`);
      });
    }

    window.addEventListener(
      "touchmove",
      (e) => {
        if (TouchControls._joyTouchId === null) return;
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          if (`t:${t.identifier}` === TouchControls._joyTouchId) {
            e.preventDefault();
            TouchControls._updateJoystick(t.clientX, t.clientY);
            break;
          }
        }
      },
      { passive: false }
    );

    const onTouchEnd = (e) => {
      FlxG._lastTouchTime = performance.now();
      for (let i = 0; i < e.changedTouches.length; i++) {
        TouchControls._releaseId(`t:${e.changedTouches[i].identifier}`);
      }
    };

    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });

    window.addEventListener("pointermove", (e) => {
      if (!TouchControls._shouldHandlePointer(e)) return;
      if (`p:${e.pointerId}` === TouchControls._joyTouchId) {
        TouchControls._updateJoystick(e.clientX, e.clientY);
      }
    });

    const onPointerEnd = (e) => {
      if (!TouchControls._shouldHandlePointer(e)) return;
      TouchControls._releaseId(`p:${e.pointerId}`);
    };

    window.addEventListener("pointerup", onPointerEnd);
    window.addEventListener("pointercancel", onPointerEnd);

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        TouchControls.resetAll();
      }
    });
  }
}
