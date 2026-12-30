import { FlxBasic } from "./FlxBasic.js";

export class FlxGroup extends FlxBasic {
  constructor() {
    super();
    this.members = [];
  }

  add(obj) {
    if (!obj) return null;
    if (this.members.indexOf(obj) === -1) {
      this.members.push(obj);
    }
    return obj;
  }

  remove(obj) {
    if (!obj) return null;
    const idx = this.members.indexOf(obj);
    if (idx !== -1) {
      this.members.splice(idx, 1);
    }
    return obj;
  }

  getFirstAvailable(ObjectClass = null) {
    for (let i = 0; i < this.members.length; i++) {
      const m = this.members[i];
      if (m && !m.exists && (!ObjectClass || m.constructor === ObjectClass)) {
        return m;
      }
    }
    return null;
  }

  countLiving() {
    let count = 0;
    for (let i = 0; i < this.members.length; i++) {
      const m = this.members[i];
      if (m && m.exists && m.alive) {
        count++;
      }
    }
    return count;
  }

  kill() {
    for (let i = 0; i < this.members.length; i++) {
      const m = this.members[i];
      if (m && m.exists) {
        m.kill();
      }
    }
    super.kill();
  }

  revive() {
    super.revive();
  }

  update() {
    if (!this.exists || !this.alive) return;
    for (let i = 0; i < this.members.length; i++) {
      const m = this.members[i];
      if (m && m.exists && m.alive) {
        m.update();
      }
    }
  }

  draw(ctx) {
    if (!this.exists || !this.visible) return;
    for (let i = 0; i < this.members.length; i++) {
      const m = this.members[i];
      if (m && m.exists && m.visible) {
        m.draw(ctx);
      }
    }
  }

  destroy() {
    for (let i = 0; i < this.members.length; i++) {
      const m = this.members[i];
      if (m && typeof m.destroy === "function") {
        m.destroy();
      }
    }
    this.members.length = 0;
  }
}
