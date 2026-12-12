import { MAX_SOURCE_BYTES, validateImageFile } from './image'

const file = (type: string, size: number) => new File([new Uint8Array(size)], 'pic', { type })

describe('validateImageFile', () => {
  it.each(['image/jpeg', 'image/png', 'image/webp'])('accepts %s', (type) => {
    expect(validateImageFile(file(type, 1000))).toBeNull()
  })

  it('rejects other file types', () => {
    expect(validateImageFile(file('image/gif', 1000))).toBe('Choose a JPEG, PNG or WebP image')
    expect(validateImageFile(file('application/pdf', 1000))).toBe('Choose a JPEG, PNG or WebP image')
  })

  it('rejects very large source files', () => {
    expect(validateImageFile(file('image/png', MAX_SOURCE_BYTES + 1))).toBe('Choose an image smaller than 10 MB')
  })
})
