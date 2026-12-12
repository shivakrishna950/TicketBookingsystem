import { tiltFromPointer } from './tilt'

const box = { left: 100, top: 50, width: 200, height: 100 }

describe('tiltFromPointer', () => {
  it('is flat when the pointer is at the centre', () => {
    const t = tiltFromPointer(200, 100, box)
    expect(t.rotateX).toBeCloseTo(0)
    expect(t.rotateY).toBeCloseTo(0)
    expect(t.glareX).toBe(50)
    expect(t.glareY).toBe(50)
  })

  it('leans the right edge away when the pointer is on the right', () => {
    const t = tiltFromPointer(300, 100, box, 10)
    expect(t.rotateY).toBeCloseTo(10)
    expect(t.rotateX).toBeCloseTo(0)
    expect(t.glareX).toBe(100)
  })

  it('tips the top edge back when the pointer is at the top', () => {
    const t = tiltFromPointer(200, 50, box, 10)
    expect(t.rotateX).toBeCloseTo(10)
    expect(t.glareY).toBe(0)
  })

  it('never tilts beyond the maximum, even outside the box', () => {
    const t = tiltFromPointer(1000, -500, box, 8)
    expect(t.rotateY).toBeCloseTo(8)
    expect(t.rotateX).toBeCloseTo(8)
  })
})
