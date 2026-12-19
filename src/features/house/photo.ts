/**
 * 把拍下来的画缩小成长边 640 像素的 JPEG：一张大约 50–120 KB，存在 iPad 上、放进备份都不占地方。
 * iPad 的 Safari 画到画布上时会按照片自带的方向转正。读不出来（不是图片、格式不认识）就抛错，由界面提示再试一次。
 */
export async function shrinkPhoto(file: Blob, longest = 640): Promise<{ image: string; w: number; h: number }> {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('照片读不出来'))
      el.src = url
    })
    const scale = Math.min(1, longest / Math.max(img.naturalWidth, img.naturalHeight))
    const w = Math.max(1, Math.round(img.naturalWidth * scale)),
      h = Math.max(1, Math.round(img.naturalHeight * scale))
    const board = document.createElement('canvas')
    board.width = w
    board.height = h
    const pen = board.getContext('2d')
    if (!pen) throw new Error('照片读不出来')
    pen.fillStyle = '#ffffff'
    pen.fillRect(0, 0, w, h)
    pen.drawImage(img, 0, 0, w, h)
    return { image: board.toDataURL('image/jpeg', 0.82), w, h }
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** 画框里画的大小（格）：长边 0.8，按画的横竖比例 */
export function artSize(w: number, h: number): { fw: number; fh: number } {
  return w >= h ? { fw: 0.8, fh: (0.8 * h) / w } : { fw: (0.84 * w) / h, fh: 0.84 }
}
