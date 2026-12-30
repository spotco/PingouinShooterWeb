import { FlxPoint } from "./flixel/FlxPoint.js";
import { Util } from "./Util.js";

export class BezierCurve {
  static TOLERANCE = 100;
  static _curve_pool = [];
  static _point_pool = [];

  constructor() {
    this._p0 = null;
    this._p1 = null;
    this._p2 = null;
    this._p3 = null;
  }

  static curve_pool_get() {
    return BezierCurve._curve_pool.length > 0
      ? BezierCurve._curve_pool.pop()
      : new BezierCurve();
  }

  static curve_pool_dispose(b) {
    BezierCurve._curve_pool.push(b);
    BezierCurve.point_pool_dispose(b._p0);
    BezierCurve.point_pool_dispose(b._p1);
    BezierCurve.point_pool_dispose(b._p2);
    BezierCurve.point_pool_dispose(b._p3);
  }

  static point_pool_get(x, y) {
    const rtv =
      BezierCurve._point_pool.length > 0
        ? BezierCurve._point_pool.pop()
        : new FlxPoint();
    rtv.x = x;
    rtv.y = y;
    return rtv;
  }

  static point_pool_dispose(p) {
    BezierCurve._point_pool.push(p);
  }

  cons(p0, p1, p2, p3) {
    this._p0 = p0;
    this._p1 = p1;
    this._p2 = p2;
    this._p3 = p3;
    return this;
  }

  static midpoint(pt_a, pt_b) {
    return BezierCurve.point_pool_get(
      (pt_b.x - pt_a.x) / 2 + pt_a.x,
      (pt_b.y - pt_a.y) / 2 + pt_a.y
    );
  }

  draw(g) {
    if (this.is_sufficiently_flat()) {
      g.moveTo(this._p0.x, this._p0.y);
      g.lineTo(this._p3.x, this._p3.y);
    } else {
      const l0 = BezierCurve.point_pool_get(this._p0.x, this._p0.y);
      const l1 = BezierCurve.midpoint(this._p0, this._p1);
      const m = BezierCurve.midpoint(this._p1, this._p2);
      const l2 = BezierCurve.midpoint(l1, m);

      const r3 = BezierCurve.point_pool_get(this._p3.x, this._p3.y);
      const r2 = BezierCurve.midpoint(this._p2, this._p3);
      const r1 = BezierCurve.midpoint(m, r2);
      const r0 = BezierCurve.midpoint(l2, r1);

      const l3 = BezierCurve.point_pool_get(r0.x, r0.y);

      BezierCurve.point_pool_dispose(m);
      BezierCurve.curve_pool_dispose(
        BezierCurve.curve_pool_get().cons(l0, l1, l2, l3).draw(g)
      );
      BezierCurve.curve_pool_dispose(
        BezierCurve.curve_pool_get().cons(r0, r1, r2, r3).draw(g)
      );
    }
    return this;
  }

  get_pt_for_t(t) {
    const cp0 = (1 - t) * (1 - t) * (1 - t);
    const cp1 = 3 * t * (1 - t) * (1 - t);
    const cp2 = 3 * t * t * (1 - t);
    const cp3 = t * t * t;
    return BezierCurve.point_pool_get(
      cp0 * this._p0.x + cp1 * this._p1.x + cp2 * this._p2.x + cp3 * this._p3.x,
      cp0 * this._p0.y + cp1 * this._p1.y + cp2 * this._p2.y + cp3 * this._p3.y
    );
  }

  is_sufficiently_flat() {
    if (Util.pt_dist(this._p0.x, this._p0.y, this._p3.x, this._p3.y) < 5) {
      return true;
    }
    let ux = 3.0 * this._p1.x - 2.0 * this._p0.x - this._p3.x;
    ux *= ux;
    let uy = 3.0 * this._p1.y - 2.0 * this._p0.y - this._p3.y;
    uy *= uy;
    let vx = 3.0 * this._p2.x - 2.0 * this._p3.x - this._p0.x;
    vx *= vx;
    let vy = 3.0 * this._p2.y - 2.0 * this._p3.y - this._p0.y;
    vy *= vy;
    if (ux < vx) ux = vx;
    if (uy < vy) uy = vy;
    return ux + uy <= BezierCurve.TOLERANCE;
  }
}
