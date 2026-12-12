export interface Box {
  left: number
  top: number
  width: number
  height: number
}

export interface Tilt {
  /** Degrees around the horizontal axis (positive tips the top edge away). */
  rotateX: number
  /** Degrees around the vertical axis (positive tips the right edge away). */
  rotateY: number
  /** Pointer position inside the box, 0-100 %, used to place the glare. */
  glareX: number
  glareY: number
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

/** Turns a pointer position over an element into a 3D tilt, at most `max` degrees per axis. */
export function tiltFromPointer(x: number, y: number, box: Box, max = 8): Tilt {
  const px = clamp01((x - box.left) / box.width)
  const py = clamp01((y - box.top) / box.height)
  return {
    rotateX: (0.5 - py) * 2 * max,
    rotateY: (px - 0.5) * 2 * max,
    glareX: Math.round(px * 100),
    glareY: Math.round(py * 100),
  }
}
