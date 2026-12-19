import type { Stop } from './world'

export interface Bloom {
  x: number
  z: number
  /** 花朵的高度 */
  top: number
}

/** 两只会飞的小动物停的地方至少隔这么远（格），远看也不会叠在一起 */
export const APART = 0.5

const byDistance = (blooms: Bloom[], x: number, z: number) => [...blooms].sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))
const key = (b: Bloom) => `${b.x},${b.z}`

/**
 * 蜜蜂和蝴蝶在花园里采花的路线。
 * 蜜蜂：从蜂箱出发，去离蜂箱最近的 3 朵花，再飞回家。
 * 蝴蝶：先去蜜蜂不去的花；花太少只能共用时，两只停在花的两边（蜜蜂在右前，蝴蝶在左后），不会叠成一团。
 */
export function flowerRounds(blooms: Bloom[], hive: { x: number; z: number } | null, bee: { x: number; z: number }, butterfly: { x: number; z: number }) {
  const home = hive ?? bee
  const beeFlowers = byDistance(blooms, home.x, home.z).slice(0, 3)
  const taken = new Set(beeFlowers.map(key))
  const free = byDistance(blooms.filter((b) => !taken.has(key(b))), butterfly.x, butterfly.z)
  const shared = free.length < 2
  const butterflyFlowers = (shared ? byDistance(blooms, butterfly.x, butterfly.z) : free).slice(0, 4)
  const beeRoute: Stop[] = [
    ...(hive ? [{ x: hive.x, y: 0.62, z: hive.z, stay: 1.4 }] : []),
    ...beeFlowers.map((f) => ({ x: f.x + 0.22, y: f.top + 0.16, z: f.z + 0.2, stay: 1.7 })),
  ]
  const butterflyRoute: Stop[] = butterflyFlowers.map((f) =>
    shared ? { x: f.x - 0.3, y: f.top + 0.3, z: f.z - 0.2, stay: 2.4 } : { x: f.x - 0.08, y: f.top + 0.22, z: f.z + 0.12, stay: 2.4 },
  )
  return { bee: beeRoute, butterfly: butterflyRoute }
}
