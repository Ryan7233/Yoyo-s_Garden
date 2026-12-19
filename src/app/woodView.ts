/**
 * 平面 2D 还是木作 3D：花园和小屋共用一个开关。在 3D 花园里点小屋，进去也是 3D 小屋。
 * 只记在这次打开里（和花园原来一样）；`?view=3d` 预览时一打开就是 3D。
 */
const preview = new URLSearchParams(location.search)
let wood = preview.get('view') === '3d' || preview.has('wood-demo')

export const woodView = {
  get: () => wood,
  set: (next: boolean) => {
    wood = next
  },
}
