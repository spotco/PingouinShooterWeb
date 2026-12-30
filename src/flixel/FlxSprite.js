import { FlxBasic } from "./FlxBasic.js";
import { FlxPoint } from "./FlxPoint.js";

class FlxAnimationController {
  constructor(sprite) {
    this._sprite = sprite;
    this._anims = new Map();
    this.curAnim = null;
  }

  add(name, frames, frameRate = 30, looped = true) {
    this._anims.set(name, {
      name,
      frames: frames.slice(),
      frameRate,
      looped,
    });
  }

  play(name, force = false) {
    const anim = this._anims.get(name);
    if (!anim) return;
    if (!force && this.curAnim && this.curAnim.name === name && !this.curAnim.finished) {
      return;
    }
    this.curAnim = {
      name: anim.name,
      frames: anim.frames,
      frameRate: anim.frameRate,
      looped: anim.looped,
      curIndex: 0,
      timer: 0,
      finished: false,
    };
    this._sprite._frameIndex = anim.frames.length > 0 ? anim.frames[0] : 0;
  }

  update(dt) {
    if (!this.curAnim || this.curAnim.finished) return;
    if (this.curAnim.frames.length <= 1 || this.curAnim.frameRate <= 0) return;

    const delay = 1 / this.curAnim.frameRate;
    this.curAnim.timer += dt;

    while (this.curAnim && this.curAnim.timer >= delay) {
      this.curAnim.timer -= delay;
      this.curAnim.curIndex++;
      if (this.curAnim.curIndex >= this.curAnim.frames.length) {
        if (this.curAnim.looped) {
          this.curAnim.curIndex = 0;
          this._sprite._frameIndex = this.curAnim.frames[0];
        } else {
          this._sprite._frameIndex = this.curAnim.frames[this.curAnim.frames.length - 1];
          this.curAnim.finished = true;
          this.curAnim = null;
          break;
        }
      } else {
        this._sprite._frameIndex = this.curAnim.frames[this.curAnim.curIndex];
      }
    }
  }
}

export class FlxSprite extends FlxBasic {
  constructor(x = 0, y = 0, simpleGraphic = null) {
    super();
    this.x = x;
    this.y = y;
    this.width = 0;
    this.height = 0;
    this.frameWidth = 0;
    this.frameHeight = 0;
    this.origin = new FlxPoint(0, 0);
    this.offset = new FlxPoint(0, 0);
    this.scale = new FlxPoint(1, 1);
    this.velocity = new FlxPoint(0, 0);
    this.angle = 0;
    this.alpha = 1;
    this.flipX = false;
    this.flipY = false;
    this.health = 1;
    this.graphic = null;
    this._fillColor = null;
    this._cols = 1;
    this._frameIndex = 0;
    this.glowFilter = null;
    this.animation = new FlxAnimationController(this);

    if (simpleGraphic) {
      this.loadGraphic(simpleGraphic);
    }
  }

  loadGraphic(graphic, animated = false, width = 0, height = 0) {
    this.graphic = graphic;
    this._fillColor = null;
    const imgW = graphic ? (graphic.naturalWidth || graphic.width) : 0;
    const imgH = graphic ? (graphic.naturalHeight || graphic.height) : 0;
    this.frameWidth = animated && width > 0 ? width : imgW;
    this.frameHeight = animated && height > 0 ? height : imgH;
    this.width = this.frameWidth;
    this.height = this.frameHeight;
    this.origin.set(this.frameWidth * 0.5, this.frameHeight * 0.5);
    this.offset.set(0, 0);
    this._cols = this.frameWidth > 0 ? Math.max(1, Math.floor(imgW / this.frameWidth)) : 1;
    this._frameIndex = 0;
    return this;
  }

  makeGraphic(w, h, color = 0xffffffff) {
    this.graphic = null;
    this._fillColor = color >>> 0;
    this.frameWidth = w;
    this.frameHeight = h;
    this.width = w;
    this.height = h;
    this.origin.set(w * 0.5, h * 0.5);
    this.offset.set(0, 0);
    this._cols = 1;
    this._frameIndex = 0;
    return this;
  }

  setPosition(x = 0, y = 0) {
    this.x = x;
    this.y = y;
  }

  reset(x, y) {
    this.revive();
    this.setPosition(x, y);
    this.velocity.set(0, 0);
  }

  centerOrigin() {
    this.origin.set(this.frameWidth * 0.5, this.frameHeight * 0.5);
  }

  updateHitbox() {
    const newWidth = Math.abs(this.scale.x) * this.frameWidth;
    const newHeight = Math.abs(this.scale.y) * this.frameHeight;
    this.width = newWidth;
    this.height = newHeight;
    this.offset.set(
      -0.5 * (newWidth - this.frameWidth),
      -0.5 * (newHeight - this.frameHeight)
    );
    this.centerOrigin();
  }

  setGlow(colorHex, alpha = 0.8, blurX = 15, blurY = 15) {
    this.glowFilter = {
      color: colorHex >>> 0,
      alpha,
      blur: Math.max(blurX, blurY),
    };
  }

  update() {
    this.animation.update(1 / 60);
  }

  draw(ctx) {
    if (!this.exists || !this.visible || this.alpha <= 0) return;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, this.alpha));

    const drawX = this.x - this.offset.x;
    const drawY = this.y - this.offset.y;

    ctx.translate(drawX + this.origin.x, drawY + this.origin.y);

    if (this.angle !== 0) {
      ctx.rotate((this.angle * Math.PI) / 180);
    }

    const sx = this.scale.x * (this.flipX ? -1 : 1);
    const sy = this.scale.y * (this.flipY ? -1 : 1);
    if (sx !== 1 || sy !== 1) {
      ctx.scale(sx, sy);
    }

    const hasGlow = this.glowFilter && this.glowFilter.alpha > 0 && this.glowFilter.blur > 0;
    if (hasGlow) {
      const c = this.glowFilter.color;
      const r = (c >>> 16) & 0xff;
      const g = (c >>> 8) & 0xff;
      const b = c & 0xff;
      const ga = Math.max(0, Math.min(1, this.glowFilter.alpha));
      ctx.shadowColor = `rgba(${r}, ${g}, ${b}, ${ga})`;
      ctx.shadowBlur = this.glowFilter.blur;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
    }

    if (this.graphic) {
      const fw = this.frameWidth;
      const fh = this.frameHeight;
      const col = this._frameIndex % this._cols;
      const row = Math.floor(this._frameIndex / this._cols);
      ctx.drawImage(
        this.graphic,
        col * fw,
        row * fh,
        fw,
        fh,
        -this.origin.x,
        -this.origin.y,
        fw,
        fh
      );
      if (hasGlow) {
        ctx.drawImage(
          this.graphic,
          col * fw,
          row * fh,
          fw,
          fh,
          -this.origin.x,
          -this.origin.y,
          fw,
          fh
        );
      }
    } else if (this._fillColor != null) {
      const c = this._fillColor;
      const a = ((c >>> 24) & 0xff) / 255;
      const r = (c >>> 16) & 0xff;
      const g = (c >>> 8) & 0xff;
      const b = c & 0xff;
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a})`;
      ctx.fillRect(-this.origin.x, -this.origin.y, this.frameWidth, this.frameHeight);
    }

    ctx.restore();
  }
}
