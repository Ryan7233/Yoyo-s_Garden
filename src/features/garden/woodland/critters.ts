// 3D 花园里地上的小动物各占一块地方：挨得太近就挪到附近的空草地，不叠在一起，也不站到别的东西上。

/** 两只小动物的中心至少隔这么远（一格是 1） */
export const ROOM = 1.3

export interface Critter {
  id: string
  x: number
  z: number
  /** 没有落脚点、只是放在默认位置的：本身就要找一块空地 */
  loose?: boolean
}
export interface Rect { x: number; y: number; w: number; h: number }

/** 站在某样东西上（按格子算，四周留一点边） */
export function onSomething(x: number, z: number, things: Rect[], margin = 0.15) {
  return things.some((t) => x > t.x - margin && x < t.x + t.w + margin && z > t.y - margin && z < t.y + t.h + margin)
}

/**
 * 按顺序给每只小动物定位置：原位置够宽敞就不动；否则从近到远一圈圈找空地。
 * 有落脚点的小动物原位置本来就挨着它喜欢的东西（兔子挨着胡萝卜），所以只看和别的小动物隔不隔得开。
 */
export function settleCritters(
  critters: Critter[],
  things: Rect[],
  size: { w: number; h: number },
  /** 团团停下来歇脚的地方：没有落脚点的小动物会绕开 */
  taken: { x: number; z: number }[] = [],
) {
  const placed: { x: number; z: number }[] = []
  const inside = (x: number, z: number) => x > 0.4 && x < size.w - 0.4 && z > 0.4 && z < size.h - 0.4
  const out = new Map<string, { x: number; z: number }>()
  // 有落脚点的先站好（青蛙在池塘里、兔子在胡萝卜旁），随便站的再在它们之间找地方
  const order = [...critters.filter((c) => !c.loose), ...critters.filter((c) => c.loose)]
  for (const c of order) {
    // 团团只是路过歇一歇：有落脚点的小动物不用给她让位，没落脚点的才绕开她
    const near = c.loose ? [...placed, ...taken] : placed
    const roomy = (x: number, z: number) => near.every((p) => Math.hypot(p.x - x, p.z - z) >= ROOM)
    let spot = { x: c.x, z: c.z }
    const fits = (x: number, z: number) => roomy(x, z) && (!c.loose || !onSomething(x, z, things))
    if (!fits(c.x, c.z)) {
      search: for (let r = 0.5; r <= 4; r += 0.5)
        for (let k = 0; k < 16; k++) {
          const a = (k / 16) * Math.PI * 2
          const x = c.x + Math.cos(a) * r,
            z = c.z + Math.sin(a) * r
          if (inside(x, z) && roomy(x, z) && !onSomething(x, z, things)) {
            spot = { x, z }
            break search
          }
        }
    }
    placed.push(spot)
    out.set(c.id, spot)
  }
  return out
}

/** 小动物溜达的路线：去掉会踩到别的小动物身上的那几站（第一站是它自己的位置，总是留着） */
export function clearRoute<T extends { x: number; z: number }>(route: T[], others: { x: number; z: number }[]) {
  return route.filter((s, i) => i === 0 || others.every((o) => Math.hypot(o.x - s.x, o.z - s.z) >= ROOM))
}
