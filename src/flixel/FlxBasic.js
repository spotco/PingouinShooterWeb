export class FlxBasic {
  constructor() {
    this.alive = true;
    this.exists = true;
    this.visible = true;
  }

  kill() {
    this.alive = false;
    this.exists = false;
  }

  revive() {
    this.alive = true;
    this.exists = true;
  }

  update() {}

  draw(ctx) {}

  destroy() {}
}
