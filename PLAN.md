# PLAN.md - Pingouin Shooter HTML5 Port

## Milestone 1: Architecture, Scaffold & Assets
- [x] Audit `_source/` (25 `.hx` files, `Project.xml`, 28 runtime PNGs, 5 BGM MP3s, 17 SFX MP3s)
- [x] Extract clean runtime assets into `assets/images/`, `assets/music/`, `assets/sounds/`
- [x] Create `AGENTS.md`, `PLAN.md`, `run.sh` (port `8105`)

## Milestone 2: Core Flixel Runtime & Playable Vertical Slice
- [ ] `index.html` (1000×500 responsive canvas, dark background, contextmenu prevention, mute toggle, source link)
- [ ] `src/flixel/` runtime (`FlxBasic.js`, `FlxGroup.js`, `FlxSprite.js`, `FlxState.js`, `FlxText.js`, `FlxBar.js`, `FlxPoint.js`, `FlxVector.js`, `Vector3D.js`, `Assets.js`, `SoundManager.js`, `SaveManager.js`, `FlxG.js`)
- [ ] `src/Stats.js`, `src/Util.js`, `src/BezierCurve.js`, `src/Main.js`
- [ ] `src/GameUI.js`, `src/GamePlayer.js`, `src/Bullet.js`, `src/PlayerBullet.js`
- [ ] `src/bgdetail/BgKelp.js`, `src/bgdetail/TopPenguin.js`
- [ ] `src/particle/BaseParticle.js`, `src/particle/BarfFishParticle.js`, `src/particle/RotateFadeVelParticle.js`
- [ ] `src/pickup/BasePickup.js`, `src/pickup/GoldFishPickup.js`, `src/pickup/EnergyUpPickup.js`, `src/pickup/OneUpPickup.js`
- [ ] `src/enemy/BaseEnemy.js`, `src/enemy/JellyfishEnemy.js`, `src/enemy/BigJellyfishEnemy.js`, `src/enemy/TunaEnemy.js`, `src/enemy/SealEnemy.js`, `src/enemy/OrcaEnemy.js`
- [ ] `src/TopState.js`, `src/GameState.js`, `src/GameEndState.js`

## Milestone 3: Full Verification & QA Sign-Off
- [ ] Headless Chromium Playwright verification (boot, title/TopState stage 0, control mode switch, dive into GameState, shooting, dashing, focus, enemy kills, healthbars, pickups, surface return, fish feeding, stages 0→1→2→3→GameEndState, death & life loss, game over reset, zero 404s, zero console errors)
- [ ] Visual screenshot inspection of all key states against `_source/assets/images/ss_1.png`, `ss_2.png`, `ss_3.png`
- [ ] Fix any defects reported by Reviewer until clean PASS
- [ ] Clean local git commits & final report to Overall Coordinator
