import { act, useStore } from '../../app/store'
import { moveTo, placeFromInventory } from '../../db/decorate'
import { getCatalogItem } from '../../data/catalog'
import { buildSceneState, hasRoomFor, type Scene } from '../../engine/placement'
import { gardenRows } from '../../engine/plots'
import { toast } from '../../ui/Toast'
import { useDecorate, type Cell, type Holding } from './useDecorate'

/** 花园里一处都放不下这件东西 */
function noRoom(catalogId: string, scene: Scene): boolean {
  const { child, plots, placed, plants } = useStore.getState()
  const item = getCatalogItem(catalogId)
  return scene === 'outdoor' && !!item && !hasRoomFor(item, buildSceneState('outdoor', plots, placed, plants, undefined, gardenRows(child)))
}

/** 把手里的东西放到某个格子上 */
export async function dropAt(cell: Cell, h: Holding) {
  const child = useStore.getState().child
  if (!child) return
  const ok = await act(() =>
    h.kind === 'new'
      ? placeFromInventory(child.id, h.catalogId, cell.x, cell.y, new Date(), cell.scene === 'indoor' ? useStore.getState().room : 'bedroom')
      : moveTo(child.id, h.id, cell.x, cell.y),
  )
  const d = useDecorate.getState()
  if (ok) {
    d.hold(null)
  } else if (!(h.kind === 'new' && noRoom(h.catalogId, cell.scene))) {
    // 整个花园都放不下时，由工具盒来问要不要扩大
    toast('这里放不下哦，换个绿色的位置试试')
  }
}
