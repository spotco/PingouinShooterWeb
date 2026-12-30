import { FlxSprite } from "./FlxSprite.js";

export class FlxBar extends FlxSprite {
  static FILL_LEFT_TO_RIGHT = 0;

  constructor(
    x = 0,
    y = 0,
    direction = FlxBar.FILL_LEFT_TO_RIGHT,
    width = 100,
    height = 10,
    parentRef = null,
    variable = "",
    min = 0,
    max = 100
  ) {
    super(x, y);
    this.direction = direction;
    this.width = width;
    this.height = height;
    this.frameWidth = width;
    this.frameHeight = height;
    this.parentRef = parentRef;
    this.variable = variable;
    this.min = min;
    this.max = max;
  }

  trackParent(dx = 0, dy = 0) {
    if (!this.parentRef) return;
    this.x = this.parentRef.x + dx;
    this.y = this.parentRef.y + dy;
  }

  draw(ctx) {
    if (!this.exists || !this.visible || this.alpha <= 0) return;
    if (!this.parentRef) return;

    const val = Number(this.parentRef[this.variable]) || 0;
    const range = this.max - this.min;
    const pct = range > 0 ? Math.max(0, Math.min(1, (val - this.min) / range)) : 0;
    const fillW = Math.round(this.width * pct);

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, this.alpha));
    const rx = Math.round(this.x);
    const ry = Math.round(this.y);
    ctx.fillStyle = "#005100";
    ctx.fillRect(rx, ry, this.width, this.height);
    if (fillW > 0) {
      ctx.fillStyle = "#00F400";
      ctx.fillRect(rx, ry, fillW, this.height);
    }
    ctx.restore();
  }
}
