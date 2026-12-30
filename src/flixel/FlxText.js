import { FlxSprite } from "./FlxSprite.js";

export class FlxText extends FlxSprite {
  constructor(x = 0, y = 0, fieldWidth = 0, text = "", size = 8) {
    super(x, y);
    this.fieldWidth = fieldWidth;
    this.text = text;
    this.size = size;
    this.color = 0xffffffff;
    this.font = '"Trebuchet MS", "DejaVu Sans", Verdana, sans-serif';
  }

  draw(ctx) {
    if (!this.exists || !this.visible || this.alpha <= 0) return;
    if (this.text == null || this.text === "") return;

    const c = this.color >>> 0;
    const r = (c >>> 16) & 0xff;
    const g = (c >>> 8) & 0xff;
    const b = c & 0xff;

    const px = Math.max(9, Math.round(this.size));
    const lineHeight = Math.round(px * 1.32);

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, this.alpha));
    ctx.font = `bold ${px}px ${this.font}`;
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.textBaseline = "top";
    ctx.textAlign = "left";

    const lines = String(this.text).split("\n");
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], Math.round(this.x), Math.round(this.y + i * lineHeight));
    }

    ctx.restore();
  }
}
