import { FlxGroup } from "./FlxGroup.js";
import { SoundManager } from "./SoundManager.js";

const KEY_NAMES = [
  "LEFT",
  "RIGHT",
  "UP",
  "DOWN",
  "W",
  "A",
  "S",
  "D",
  "Z",
  "X",
  "SHIFT",
  "SPACE",
  "ENTER",
  "M",
];

function createKeyMap() {
  const map = {};
  for (let i = 0; i < KEY_NAMES.length; i++) {
    map[KEY_NAMES[i]] = false;
  }
  return map;
}

function mapEventToKeyName(e) {
  switch (e.code) {
    case "ArrowLeft":
      return "LEFT";
    case "ArrowRight":
      return "RIGHT";
    case "ArrowUp":
      return "UP";
    case "ArrowDown":
      return "DOWN";
    case "KeyW":
      return "W";
    case "KeyA":
      return "A";
    case "KeyS":
      return "S";
    case "KeyD":
      return "D";
    case "KeyZ":
      return "Z";
    case "KeyX":
      return "X";
    case "ShiftLeft":
    case "ShiftRight":
      return "SHIFT";
    case "Space":
      return "SPACE";
    case "Enter":
      return "ENTER";
    case "KeyM":
      return "M";
    default:
      break;
  }

  const k = e.key ? e.key.toLowerCase() : "";
  switch (k) {
    case "arrowleft":
      return "LEFT";
    case "arrowright":
      return "RIGHT";
    case "arrowup":
      return "UP";
    case "arrowdown":
      return "DOWN";
    case "w":
      return "W";
    case "a":
      return "A";
    case "s":
      return "S";
    case "d":
      return "D";
    case "z":
      return "Z";
    case "x":
      return "X";
    case "shift":
      return "SHIFT";
    case " ":
      return "SPACE";
    case "enter":
      return "ENTER";
    case "m":
      return "M";
    default:
      return null;
  }
}

function collectSprites(obj, out) {
  if (!obj || !obj.exists || !obj.alive) return;
  if (obj instanceof FlxGroup || Array.isArray(obj.members)) {
    const members = obj.members;
    for (let i = 0; i < members.length; i++) {
      collectSprites(members[i], out);
    }
  } else {
    out.push(obj);
  }
}

const STEP = 1000 / 60;
const MAX_ACCUM = 100;

export class FlxG {
  static width = 1000;
  static height = 500;
  static frameCount = 0;

  static keys = {
    pressed: createKeyMap(),
    justPressed: createKeyMap(),
  };

  static _mouseVisible = false;
  static mouse = {
    x: 500,
    y: 250,
    pressed: false,
    justPressed: false,
    justPressedRight: false,
    get visible() {
      return FlxG._mouseVisible;
    },
    set visible(v) {
      FlxG._mouseVisible = Boolean(v);
      if (FlxG._canvas) {
        FlxG._canvas.style.cursor = FlxG._mouseVisible ? "crosshair" : "none";
      }
    },
  };

  static touch = {
    active: false,
    moveX: 0,
    moveY: 0,
    shoot: false,
    justPressedShoot: false,
    dash: false,
    justPressedDash: false,
    focus: false,
    justTappedCanvas: false,
  };

  static _lastTouchTime = -Infinity;
  static _onTouchFocusReset = null;
  static _onTouchReset = null;

  static sound = new SoundManager();
  static state = null;

  static _canvas = null;
  static _ctx = null;
  static _pendingState = null;
  static _inStep = false;
  static _running = false;
  static _rafId = null;
  static _lastTime = 0;
  static _accum = 0;
  static _inputsBound = false;

  static init(canvas, initialState = null) {
    FlxG._canvas = canvas;
    FlxG._ctx = canvas.getContext("2d");
    FlxG._canvas.style.cursor = FlxG._mouseVisible ? "crosshair" : "none";

    if (!FlxG._inputsBound) {
      FlxG._bindInputs();
      FlxG._inputsBound = true;
    }

    if (initialState) {
      FlxG.switchState(initialState);
    }

    if (!FlxG._running) {
      FlxG._running = true;
      FlxG._lastTime = performance.now();
      FlxG._accum = 0;
      FlxG._rafId = requestAnimationFrame(FlxG._loop);
    }
  }

  static start(canvas, initialState = null) {
    FlxG.init(canvas, initialState);
  }

  static _bindInputs() {
    const unlockAudio = () => {
      FlxG.sound.unlock();
    };

    window.addEventListener("touchstart", unlockAudio, {
      capture: true,
      passive: true,
    });
    window.addEventListener("pointerdown", unlockAudio, {
      capture: true,
      passive: true,
    });
    document.addEventListener("contextmenu", (e) => {
      e.preventDefault();
    });

    window.addEventListener("keydown", (e) => {
      unlockAudio();

      if (
        e.code === "ArrowUp" ||
        e.code === "ArrowDown" ||
        e.code === "ArrowLeft" ||
        e.code === "ArrowRight" ||
        e.code === "Space"
      ) {
        e.preventDefault();
      }

      const name = mapEventToKeyName(e);
      if (!name) return;

      if (!e.repeat && !FlxG.keys.pressed[name]) {
        FlxG.keys.justPressed[name] = true;
        if (name === "M") {
          FlxG.sound.toggleMute();
        }
      }
      FlxG.keys.pressed[name] = true;
    });

    window.addEventListener("keyup", (e) => {
      const name = mapEventToKeyName(e);
      if (!name) return;
      FlxG.keys.pressed[name] = false;
    });

    window.addEventListener("blur", () => {
      for (let i = 0; i < KEY_NAMES.length; i++) {
        FlxG.keys.pressed[KEY_NAMES[i]] = false;
        FlxG.keys.justPressed[KEY_NAMES[i]] = false;
      }
      FlxG.mouse.pressed = false;
      FlxG.mouse.justPressed = false;
      FlxG.mouse.justPressedRight = false;
      if (typeof FlxG._onTouchReset === "function") {
        FlxG._onTouchReset();
      } else {
        FlxG.touch.moveX = 0;
        FlxG.touch.moveY = 0;
        FlxG.touch.shoot = false;
        FlxG.touch.justPressedShoot = false;
        FlxG.touch.dash = false;
        FlxG.touch.justPressedDash = false;
        FlxG.touch.justTappedCanvas = false;
      }
    });

    const updateMousePos = (clientX, clientY) => {
      if (!FlxG._canvas) return;
      const rect = FlxG._canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      FlxG.mouse.x = ((clientX - rect.left) / rect.width) * FlxG.width;
      FlxG.mouse.y = ((clientY - rect.top) / rect.height) * FlxG.height;
    };

    window.addEventListener("mousemove", (e) => {
      if (performance.now() - FlxG._lastTouchTime < 500) return;
      updateMousePos(e.clientX, e.clientY);
    });

    if (FlxG._canvas) {
      FlxG._canvas.addEventListener("contextmenu", (e) => {
        e.preventDefault();
      });

      FlxG._canvas.addEventListener("mousedown", (e) => {
        unlockAudio();
        if (performance.now() - FlxG._lastTouchTime < 500) return;
        updateMousePos(e.clientX, e.clientY);
        if (e.button === 0) {
          FlxG.mouse.pressed = true;
          FlxG.mouse.justPressed = true;
        } else if (e.button === 2) {
          e.preventDefault();
          FlxG.mouse.justPressedRight = true;
        }
      });
    }

    window.addEventListener("mouseup", (e) => {
      if (e.button === 0) {
        FlxG.mouse.pressed = false;
      }
    });

    const muteBtn = document.getElementById("mute-btn");
    if (muteBtn) {
      const updateBtnText = (muted) => {
        muteBtn.textContent = muted ? "Sound: Off" : "Sound: On";
      };
      updateBtnText(FlxG.sound.muted);
      FlxG.sound.onMuteChange(updateBtnText);
      muteBtn.onclick = () => {
        FlxG.sound.unlock();
        FlxG.sound.toggleMute();
        muteBtn.blur();
      };
    }
  }

  static switchState(newState) {
    FlxG._pendingState = newState;
    if (!FlxG._inStep) {
      FlxG._applyPendingState();
    }
  }

  static _applyPendingState() {
    while (FlxG._pendingState) {
      const next = FlxG._pendingState;
      FlxG._pendingState = null;

      if (FlxG.state && typeof FlxG.state.destroy === "function") {
        FlxG.state.destroy();
      }
      if (typeof FlxG._onTouchFocusReset === "function") {
        FlxG._onTouchFocusReset();
      } else {
        FlxG.touch.focus = false;
      }
      FlxG.state = next;
      if (FlxG.state && typeof FlxG.state.create === "function") {
        FlxG.state.create();
      }
    }
  }

  static _clearJustPressed() {
    for (let i = 0; i < KEY_NAMES.length; i++) {
      FlxG.keys.justPressed[KEY_NAMES[i]] = false;
    }
    FlxG.mouse.justPressed = false;
    FlxG.mouse.justPressedRight = false;
    FlxG.touch.justPressedShoot = false;
    FlxG.touch.justPressedDash = false;
    FlxG.touch.justTappedCanvas = false;
  }

  static stepFrame() {
    FlxG._inStep = true;
    try {
      if (FlxG.state && FlxG.state.exists && FlxG.state.alive) {
        FlxG.state.update();
      }
      FlxG._clearJustPressed();
      FlxG.frameCount++;
    } finally {
      FlxG._inStep = false;
    }
    FlxG._applyPendingState();
  }

  static render() {
    if (!FlxG._ctx) return;
    const ctx = FlxG._ctx;
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, FlxG.width, FlxG.height);

    if (FlxG.state && FlxG.state.exists && FlxG.state.visible) {
      FlxG.state.draw(ctx);
    }
  }

  static _loop(now) {
    if (!FlxG._running) return;
    const delta = Math.max(0, now - FlxG._lastTime);
    FlxG._lastTime = now;
    FlxG._accum = Math.min(FlxG._accum + delta, MAX_ACCUM);

    while (FlxG._accum >= STEP) {
      FlxG.stepFrame();
      FlxG._accum -= STEP;
    }

    FlxG.render();
    FlxG._rafId = requestAnimationFrame(FlxG._loop);
  }

  static overlap(objA, objB, notifyCallback = null) {
    if (!objA || !objB) return false;

    const listA = [];
    const listB = [];
    collectSprites(objA, listA);
    collectSprites(objB, listB);

    let overlapped = false;
    for (let i = 0; i < listA.length; i++) {
      const a = listA[i];
      if (!a.exists || !a.alive) continue;
      for (let j = 0; j < listB.length; j++) {
        const b = listB[j];
        if (a === b || !b.exists || !b.alive) continue;
        if (
          a.x < b.x + b.width &&
          a.x + a.width > b.x &&
          a.y < b.y + b.height &&
          a.y + a.height > b.y
        ) {
          overlapped = true;
          if (notifyCallback) {
            notifyCallback(a, b);
          }
          if (!a.exists || !a.alive) break;
        }
      }
    }
    return overlapped;
  }
}
