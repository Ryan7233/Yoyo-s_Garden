import { lazy, Suspense, useState, type CSSProperties } from 'react'
import type { PlantInstance } from '../../data/types'
import { useStore, act } from '../../app/store'
import { BALANCE } from '../../data/balance'
import { POND_ID } from '../../data/plants'
import { Mascot } from '../../ui/Mascot'
import { ScrollHints } from '../../ui/ScrollHints'
import { ConfirmDialog } from '../../ui/Modal'
import { toast } from '../../ui/Toast'
import { House } from './House'
import { PlantArt } from './PlantArt'
import { PlantSheet } from './PlantSheet'
import { SeedPicker } from './SeedPicker'
import { SKY, skyPhase } from './sky'
import { HOUSE_RECT, ORCHARD_PITS, ORCHARD_RECT, expandCandidates, gardenRows, pitAt, plantRect } from '../../engine/plots'
import { getCatalogItem } from '../../data/catalog'
import { inSeason } from '../../data/seasons'
import { expandPlot } from '../../db/garden'
import { PlacedView, placedProps } from '../decorate/PlacedView'
import { PlacementLayer } from '../decorate/PlacementLayer'
import { AnchoredVisitors, Visitors } from './Visitors'
import { ComboSparkles, GoalHint } from './GardenGoals'
import { WishBar } from './WishBar'
import { FavorChips } from './Favors'
import { Horizon, GroundDecor, Snowfall } from './Scenery'
import { gridCell } from './grid'
import { CourageSunflower } from '../courage/CourageSunflower'
import './garden.css'

import { PlantFx } from './PlantFx'
import { woodView } from '../../app/woodView'
const Woodland = lazy(() => import('./woodland/Woodland'))

/** 刚发生的一件事：浇水、长大一阶，或者收获（plant 是收获前的那一株，3D 里播动画用） */
type Fx = { id: string; kind: 'water' | 'grow' | 'harvest'; plant?: PlantInstance }

/**
 * 室外花园：天空 → 远景树丛 → 小屋和种植区 → 前景草地。
 * 平面花园的地块、植物和拖放目标共用同一套行列坐标。
 * 格子最小 64px，屏幕放不下时整片花园可以滑动，而不是继续缩小。
 */
export function GardenScene({ onEnterHouse }: { onEnterHouse: () => void }) {
  const { child, plots, plants, placed, today, balance, decorating } = useStore()
  const [plantId, setPlantId] = useState<string | null>(null)
  const [emptyPlot, setEmptyPlot] = useState<{ x: number; y: number; pondId?: string } | null>(null)
  const [expanding, setExpanding] = useState(false)
  const [expandAt, setExpandAt] = useState<{ x: number; y: number } | null>(null)
  const [fx, setFx] = useState<Fx | null>(null)
  const [wood, setWood] = useState(woodView.get)
  const switchView = (next: boolean) => { woodView.set(next); setWood(next) }
  if (!child) return null

  const rows = gardenRows(child)
  const phase = skyPhase(new Date().getHours())
  const winter = inSeason('winter', today)
  const outdoorPlants = plants.filter((p) => p.scene === 'outdoor')
  const outdoorPlaced = placed.filter((p) => p.scene === 'outdoor')
  const sized = outdoorPlaced.map((p) => {
    const s = getCatalogItem(p.catalogId)?.size ?? [1, 1]
    return { ...p, w: s[0], h: s[1] }
  })
  const candidates = expanding ? expandCandidates(plots, sized, rows) : []
  const soilCount = plots.filter((p) => p.kind === 'soil').length

  const showFx = (f: Fx) => {
    setFx(f)
    setTimeout(() => setFx((cur) => (cur === f ? null : cur)), f.kind === 'harvest' ? 2400 : 1700)
  }

  const tapPond = (pondId: string, x: number, y: number) => {
    if (expanding || decorating) return
    const p = outdoorPlants.find((q) => q.pondId === pondId)
    if (p) setPlantId(p.id)
    else setEmptyPlot({ x, y, pondId })
  }

  const tapPlot = (x: number, y: number) => {
    if (expanding || decorating) return
    // 点树坑里任何一格，都算这个树坑（树记在左上角）
    const pit = pitAt(x, y)
    if (pit) {
      x = pit.x
      y = pit.y
    }
    const p = outdoorPlants.find((q) => !q.pondId && q.x === x && q.y === y)
    if (p) setPlantId(p.id)
    else setEmptyPlot({ x, y })
  }

  const gridStyle = {
    '--cols': BALANCE.gridWidth,
    '--rows': rows,
  } as CSSProperties

  return (
    <>
      {wood ? <Suspense fallback={<p role="status">正在打开木作花园…</p>}><Woodland key={rows} onHouse={onEnterHouse} onPlot={tapPlot} onPond={tapPond} candidates={candidates} onExpand={setExpandAt} onExit={()=>switchView(false)} carded={!!plantId || !!emptyPlot} fx={fx} /></Suspense> : <>
      <ScrollHints />
      <div className="scene-scroll">
        <div className={`garden phase-${phase}${winter ? ' winter' : ''}`} style={gridStyle}>
          <div className="sky" style={{ background: SKY[phase] }}>
            {phase === 'night' ? <div className="moon" /> : <div className="sun" />}
            {phase === 'night' && <div className="stars" />}
            <div className="cloud" style={{ top: '22%', animationDuration: '110s' }} />
            <div className="cloud small" style={{ top: '48%', animationDuration: '150s', animationDelay: '-70s' }} />
            <Horizon night={phase === 'night'} winter={winter} />
          </div>
          <div className="ground-wrap">
            <GroundDecor winter={winter} />
            <div className="ground">
              <button className="house-cell" style={gridCell(HOUSE_RECT.x, HOUSE_RECT.y, HOUSE_RECT.w, HOUSE_RECT.h)} onClick={onEnterHouse} aria-label="进入小屋">
                <House roof={child.houseColor} fluid snow={winter} />
              </button>
              {!decorating && <CourageSunflower />}

              <div className="orchard-yard" style={gridCell(ORCHARD_RECT.x, ORCHARD_RECT.y, ORCHARD_RECT.w, ORCHARD_RECT.h)} aria-hidden>
                <span className="orchard-sign">果园</span>
              </div>
              {ORCHARD_PITS.map((r) => (
                <button key={`pit${r.x}-${r.y}`} className="plot pit" style={gridCell(r.x, r.y, r.w, r.h)} onClick={() => tapPlot(r.x, r.y)} aria-label="树坑" />
              ))}

              {plots.map((p) => (
                <button
                  key={`${p.x}-${p.y}`}
                  className={`plot ${p.kind}`}
                  style={gridCell(p.x, p.y)}
                  onClick={() => tapPlot(p.x, p.y)}
                  aria-label="地块"
                />
              ))}

              {outdoorPlaced.map((p) => (
                <PlacedView key={p.id} {...placedProps(p)} onTap={p.catalogId === POND_ID ? () => tapPond(p.id, p.x, p.y) : undefined} />
              ))}

              {outdoorPlants.map((p) => (
                <div key={p.id} className={`plant${p.pondId ? ' in-pond' : plantRect(p).w > 1 ? ' in-orchard' : ''}`} style={gridCell(p.x, p.y, plantRect(p).w, plantRect(p).h)}>
                  <PlantArt plant={p} today={today} fluid hop={fx?.id === p.id && fx.kind === 'grow'} />
                </div>
              ))}
              {fx?.plant && fx.plant.scene === 'outdoor' && (
                <div key={fx.id + fx.kind} className={`plant-fx${plantRect(fx.plant).w > 1 ? ' big' : ''}`} style={gridCell(fx.plant.x, fx.plant.y, plantRect(fx.plant).w, plantRect(fx.plant).h)} aria-hidden>
                  <PlantFx kind={fx.kind} plant={fx.plant} />
                </div>
              )}

              <ComboSparkles />
              <AnchoredVisitors />

              {decorating && <PlacementLayer scene="outdoor" layer="ground" cols={BALANCE.gridWidth} rows={rows} />}

              {candidates.map((c) => (
                <button key={`c${c.x}-${c.y}`} className="expand-cell pop" style={gridCell(c.x, c.y)} onClick={() => setExpandAt(c)} aria-label="扩建这里">
                  <span>＋</span>
                </button>
              ))}
            </div>
          </div>
          {winter && <Snowfall />}
          <Visitors scene="outdoor" />
        </div>
      </div>

      {!decorating && <button className="btn wood-entry" onClick={()=>switchView(true)}>木作 3D</button>}
      </>}
      {/* 浮在天空上的工具：不随场景滑动，也不盖住地块 */}
      {!decorating && (
        <div className="scene-overlay top">
          {!expanding && <WishBar />}
          {!expanding && <FavorChips />}
          {!expanding && <GoalHint />}
          <span className="spacer" />
          {expanding ? (
            <>
              <span className="scene-hint pop">点一个“＋”，花 {BALANCE.plotExpandCost} 金币开一块新地</span>
              <button className="btn btn-primary" onClick={() => setExpanding(false)}>完成扩建</button>
            </>
          ) : (
            soilCount < BALANCE.maxPlots && (
              <button className="btn" onClick={() => setExpanding(true)}>🧱 扩建地块</button>
            )
          )}
        </div>
      )}

      {outdoorPlants.length === 0 && !expanding && !decorating && (
        <div className="garden-empty">
          <span className="bubble">{child.mascotName}：点一块空地，种下第一颗种子吧</span>
          <Mascot size={72} bounce />
        </div>
      )}

      {plantId && (
        <PlantSheet
          plantId={plantId}
          onClose={() => setPlantId(null)}
          onWatered={(id, stageUp) => showFx({ id, kind: stageUp ? 'grow' : 'water', plant: outdoorPlants.find((p) => p.id === id) })}
          onHarvested={(plant) => showFx({ id: plant.id, kind: 'harvest', plant })}
          sheet={wood}
        />
      )}
      {emptyPlot && <SeedPicker x={emptyPlot.x} y={emptyPlot.y} pondId={emptyPlot.pondId} orchard={!!pitAt(emptyPlot.x, emptyPlot.y)} sheet={wood} onClose={() => setEmptyPlot(null)} />}
      {expandAt && (
        <ConfirmDialog
          title={`花 ${BALANCE.plotExpandCost} 金币开一块新地？`}
          message={
            balance.coin < BALANCE.plotExpandCost
              ? `还差 ${BALANCE.plotExpandCost - balance.coin} 金币`
              : `买完还剩 ${balance.coin - BALANCE.plotExpandCost} 金币`
          }
          confirmText="开地"
          onCancel={() => setExpandAt(null)}
          onConfirm={async () => {
            const r = await act(() => expandPlot(child.id, expandAt.x, expandAt.y))
            setExpandAt(null)
            if (r.ok) toast('新地块开好啦！')
            else if (r.reason === 'coins') toast(`还差 ${BALANCE.plotExpandCost - balance.coin} 金币，完成任务可以攒金币`)
          }}
        />
      )}
    </>
  )
}
