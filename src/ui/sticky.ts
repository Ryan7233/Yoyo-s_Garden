import { useEffect, useState } from 'react'

/**
 * 卡片上做到一半的进度（读了几遍、打了几个勾、翻到第几张）：存在这台 iPad 上，
 * 关掉卡片、切出去、锁屏、App 被系统关掉再打开都还在。键里带日期，过 8 天自动清掉。
 * 存不了（隐私模式、空间满）就只在这次打开里记住，不报错。
 */
const PREFIX = 'prog:'
const KEEP_MS = 8 * 86400_000
const memory = new Map<string, string>()

function readRaw(key: string): string | null {
  // 这次打开里写过的以内存为准：iPad 空间满时 localStorage 写不进去，里面还是旧值
  const mem = memory.get(key)
  if (mem !== undefined) return mem
  try {
    return localStorage.getItem(PREFIX + key)
  } catch {
    return null
  }
}

function writeRaw(key: string, value: string) {
  memory.set(key, value)
  try {
    localStorage.setItem(PREFIX + key, value)
  } catch {
    /* 存不了就只留在内存里 */
  }
}

/** 读出保存的进度；没有、太旧或格式不对时返回 undefined */
export function readProgress<T>(key: string, now = Date.now()): T | undefined {
  const raw = readRaw(key)
  if (!raw) return undefined
  try {
    const { v, at } = JSON.parse(raw) as { v: T; at: number }
    return typeof at === 'number' && now - at <= KEEP_MS ? v : undefined
  } catch {
    return undefined
  }
}

export function writeProgress<T>(key: string, value: T, now = Date.now()) {
  writeRaw(key, JSON.stringify({ v: value, at: now }))
}

/** 清掉过期的进度（启动时跑一次） */
export function pruneProgress(now = Date.now()) {
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i)
      if (!k?.startsWith(PREFIX)) continue
      try {
        const { at } = JSON.parse(localStorage.getItem(k) ?? '') as { at: number }
        if (!(now - at <= KEEP_MS)) localStorage.removeItem(k)
      } catch {
        localStorage.removeItem(k)
      }
    }
  } catch {
    /* 不能访问存储就算了 */
  }
}

/**
 * 像 useState 一样用，只是值会按 key 存下来。
 * revive 把存下的旧值整理成现在能用的样子（比如卡片内容改过、步骤对不上时）。
 */
export function useSticky<T>(key: string, initial: () => T, revive: (saved: T) => T = (s) => s) {
  const [value, setValue] = useState<T>(() => {
    const saved = readProgress<T>(key)
    return saved === undefined ? initial() : revive(saved)
  })
  useEffect(() => {
    writeProgress(key, value)
  }, [key, value])
  return [value, setValue] as const
}
