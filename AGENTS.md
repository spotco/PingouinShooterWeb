# AGENTS.md - Pingouin Shooter HTML5 Port

## Project Overview

This is a direct, faithful, source-matching HTML5 Canvas 2D port of **Pingouin Shooter**
([spotco/pingouin_shooter](https://github.com/spotco/pingouin_shooter)), originally created in
Haxe / HaxeFlixel for Ludum Dare 29 ("Beneath the Surface").

The JavaScript source mirrors `_source/source/` file-for-file in structure, class names,
method names, field names, state machines, timing (60 FPS fixed step), physics, spawning,
animations, visuals, and audio.

Original source (read-only, gitignored): `_source/`

## Core Principles

- **Fidelity first**: Preserve exact HaxeFlixel gameplay mechanics, controls (`Arrow+ZX` and
  `WASD+Mouse`), 1000×500 coordinate system, 60Hz fixed-timestep update loop, hitbox/dash
  grazing behavior, all 4 stages + ending cutscene, enemy AI & bullet patterns, pickups,
  glow filters, animations, HUD, and audio.
- **No build step, zero external dependencies**: Vanilla JavaScript ES modules + HTML5 Canvas 2D
  + Web Audio API, served statically on port `8105` via `python3 -m http.server 8105`.
- **Clean HaxeFlixel runtime shim**: `src/flixel/` implements the exact subset of HaxeFlixel
  used by the game (`FlxG`, `FlxBasic`, `FlxGroup`, `FlxSprite`, `FlxState`, `FlxText`, `FlxBar`,
  `FlxPoint`, `FlxVector`, `Vector3D`, `Assets`, `SoundManager`, `SaveManager`) with faithful
  HaxeFlixel semantics (top-left AABB, center rotation origin, `FlxGroup.kill()`/`revive()`,
  `getFirstAvailable`, `overlap`, `GlowFilter` via canvas shadow blur).
- **Direct file-for-file mapping**: Every `.hx` file in `_source/source/` maps to its matching
  `.js` file under `src/`.

## How To Run

```bash
./run.sh
# or
python3 -m http.server 8105
```

Open `http://localhost:8105`.

## Source Mapping

| Original Haxe (`_source/source/`) | HTML5 JS (`src/`) |
|---|---|
| `Main.hx` | `src/Main.js` |
| `Stats.hx` | `src/Stats.js` |
| `Util.hx` | `src/Util.js` |
| `BezierCurve.hx` | `src/BezierCurve.js` |
| `TopState.hx` | `src/TopState.js` |
| `GameState.hx` | `src/GameState.js` |
| `GameEndState.hx` | `src/GameEndState.js` |
| `GamePlayer.hx` | `src/GamePlayer.js` |
| `GameUI.hx` | `src/GameUI.js` |
| `Bullet.hx` | `src/Bullet.js` |
| `PlayerBullet.hx` | `src/PlayerBullet.js` |
| `bgdetail/BgKelp.hx` | `src/bgdetail/BgKelp.js` |
| `bgdetail/TopPenguin.hx` | `src/bgdetail/TopPenguin.js` |
| `enemy/BaseEnemy.hx` | `src/enemy/BaseEnemy.js` |
| `enemy/JellyfishEnemy.hx` | `src/enemy/JellyfishEnemy.js` |
| `enemy/BigJellyfishEnemy.hx` | `src/enemy/BigJellyfishEnemy.js` |
| `enemy/TunaEnemy.hx` | `src/enemy/TunaEnemy.js` |
| `enemy/SealEnemy.hx` | `src/enemy/SealEnemy.js` |
| `enemy/OrcaEnemy.hx` | `src/enemy/OrcaEnemy.js` |
| `particle/BaseParticle.hx` | `src/particle/BaseParticle.js` |
| `particle/BarfFishParticle.hx` | `src/particle/BarfFishParticle.js` |
| `particle/RotateFadeVelParticle.hx` | `src/particle/RotateFadeVelParticle.js` |
| `pickup/BasePickup.hx` | `src/pickup/BasePickup.js` |
| `pickup/GoldFishPickup.hx` | `src/pickup/GoldFishPickup.js` |
| `pickup/EnergyUpPickup.hx` | `src/pickup/EnergyUpPickup.js` |
| `pickup/OneUpPickup.hx` | `src/pickup/OneUpPickup.js` |

## Critical HaxeFlixel Fidelity Notes

1. **Sprite Coordinates & Rotation**: `x, y` is top-left of the bounding box; rotation (`angle`
   in degrees, clockwise) and `scale` pivot around `(x + origin.x, y + origin.y)`, where `origin`
   defaults to `(frameWidth / 2, frameHeight / 2)`. `updateHitbox()` updates `width, height` and
   `offset` from `scale` (used by `OrcaEnemy`).
2. **`FlxGroup.kill()` vs `revive()`**: `FlxGroup.kill()` calls `kill()` on every member AND
   sets the group dead (`alive = exists = false`). `FlxGroup.revive()` revives ONLY the group
   flag (`alive = exists = true`) without reviving members (used by `GameStateMode_Death_Fall`).
3. **Overlap Collision**: `FlxG.overlap(a, b, cb)` supports both `FlxSprite` and `FlxGroup`
   recursively with AABB intersection (`a.x < b.x + b.width && a.x + a.width > b.x && ...`).
   During dash (`_player._dash_ct > 0`), `_enemy_bullets` overlaps `_player` (the `FlxGroup`,
   hitting `_body` and destroying bullets). Otherwise it overlaps `_player._hitbox` (9×9 core).
4. **60 FPS Fixed Step**: All velocities, timers, decays (`*= 0.95`), and fades (`+/-= 0.05`)
   advance at 60 steps/sec regardless of monitor refresh rate.
5. **Debug Hook**: `window.__GAME_DEBUG__` exposes state inspection and deterministic QA helpers.
