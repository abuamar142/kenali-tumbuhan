// Sisipkan chunk pHYs ke PNG agar metadata DPI = 300 (canvas tidak menulisnya).
const CRC_TABLE = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

export async function setPngDpi(blob: Blob, dpi: number): Promise<Blob> {
  const src = new Uint8Array(await blob.arrayBuffer())
  const ppm = Math.round(dpi / 0.0254)
  const chunk = new Uint8Array(21)
  const v = new DataView(chunk.buffer)
  v.setUint32(0, 9)
  chunk.set([0x70, 0x48, 0x59, 0x73], 4) // "pHYs"
  v.setUint32(8, ppm)
  v.setUint32(12, ppm)
  chunk[16] = 1 // unit: meter
  v.setUint32(17, crc32(chunk.subarray(4, 17)))
  // PNG signature (8) + IHDR chunk (25) = 33
  const out = new Uint8Array(src.length + chunk.length)
  out.set(src.subarray(0, 33), 0)
  out.set(chunk, 33)
  out.set(src.subarray(33), 33 + chunk.length)
  return new Blob([out], { type: 'image/png' })
}
