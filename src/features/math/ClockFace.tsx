import { useState } from 'react'
import { clockAngles, clockHands, clockName, randomClock } from './clock'
import './math.css'

/** 一个钟面：短短粗粗的时针（粉），长长细细的分针（蓝） */
export function ClockFace({ time, size = 150, label }: { time: string; size?: number; label?: string }) {
  const { hour, minute } = clockAngles(time)
  return (
    <svg className="clock-face" width={size} height={size} viewBox="0 0 200 200" role="img" aria-label={label ?? `钟面：${clockName(time)}`}>
      <circle cx="100" cy="100" r="94" className="clock-rim" />
      {Array.from({ length: 60 }, (_, i) => (
        <line key={i} x1="100" y1={i % 5 ? 12 : 10} x2="100" y2={i % 5 ? 17 : 22} className={i % 5 ? 'clock-tick' : 'clock-tick big'} transform={`rotate(${i * 6} 100 100)`} />
      ))}
      {Array.from({ length: 12 }, (_, i) => {
        const n = i + 1
        const a = (n * 30 * Math.PI) / 180
        return (
          <text key={n} x={100 + 64 * Math.sin(a)} y={100 - 64 * Math.cos(a)} className="clock-num" textAnchor="middle" dominantBaseline="central">
            {n}
          </text>
        )
      })}
      <line x1="100" y1="108" x2="100" y2="24" className="clock-minute" transform={`rotate(${minute} 100 100)`} />
      <line x1="100" y1="106" x2="100" y2="52" className="clock-hour" transform={`rotate(${hour} 100 100)`} />
      <circle cx="100" cy="100" r="6" className="clock-pin" />
    </svg>
  )
}

/** 考考我：出一个钟面，先说是几时，再点“看答案” */
export function ClockQuiz() {
  const [time, setTime] = useState(() => randomClock())
  const [shown, setShown] = useState(false)
  return (
    <div className="clock-quiz">
      <ClockFace time={time} />
      {shown ? (
        <p className="clock-answer">
          <b className="num">{clockName(time)}</b>
          <span>{clockHands(time)}</span>
        </p>
      ) : (
        <p className="clock-answer hint">先说出来，再看答案</p>
      )}
      <div className="clock-quiz-btns">
        {!shown && <button className="btn btn-ghost" onClick={() => setShown(true)}>看答案</button>}
        <button className="btn btn-ghost" onClick={() => { setTime(randomClock(time)); setShown(false) }}>换一个</button>
      </div>
    </div>
  )
}
