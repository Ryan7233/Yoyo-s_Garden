/** 认钟表（一年级只学整时和半时）：时间写成 'H:MM'，H 是 1–12，MM 是 00 或 30 */

export function parseClock(time: string): { h: number; m: number } {
  const [h, m] = time.split(':').map(Number)
  return { h: ((h - 1) % 12 + 12) % 12 + 1, m }
}

/** 课本的读法：7 时、8 时半；不是整时半时的（家庭作业里画的）说“快到 7 时”“9 时刚过” */
export function clockName(time: string): string {
  const { h, m } = parseClock(time)
  if (m === 30) return `${h} 时半`
  if (m === 0) return `${h} 时`
  return m > 30 ? `快到 ${h === 12 ? 1 : h + 1} 时` : `${h} 时刚过`
}

/** 两根针指在哪里：整时分针指 12，半时分针指 6、时针在两个数中间 */
export function clockHands(time: string): string {
  const { h, m } = parseClock(time)
  return m === 30 ? `分针指着 6，时针在 ${h} 和 ${h === 12 ? 1 : h + 1} 中间` : `分针指着 12，时针指着 ${h}`
}

/** 两根针的角度（从 12 往右转多少度）：半时时针走到两个数中间 */
export function clockAngles(time: string): { hour: number; minute: number } {
  const { h, m } = parseClock(time)
  return { hour: (h % 12) * 30 + m / 2, minute: m * 6 }
}

/** 考考我：随便出一个整时或半时，不和上一个一样 */
export function randomClock(prev?: string, rand: () => number = Math.random): string {
  for (;;) {
    const t = `${1 + Math.floor(rand() * 12)}:${rand() < 0.5 ? '00' : '30'}`
    if (t !== prev) return t
  }
}
