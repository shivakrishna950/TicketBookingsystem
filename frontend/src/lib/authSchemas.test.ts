import { fieldErrors, loginSchema, registerSchema } from './authSchemas'

describe('loginSchema', () => {
  it('accepts a valid email and password, trimming and lower-casing the email', () => {
    const result = loginSchema.safeParse({ email: '  Asha@Example.COM ', password: 'x' })
    expect(result.success && result.data).toEqual({ email: 'asha@example.com', password: 'x' })
  })

  it('explains each invalid field', () => {
    const result = loginSchema.safeParse({ email: 'nope', password: '' })
    expect(result.success).toBe(false)
    expect(fieldErrors(result.error!)).toEqual({
      email: 'Enter a valid email address',
      password: 'Enter your password',
    })
  })
})

describe('registerSchema', () => {
  const valid = { name: 'Asha Rao', email: 'asha@example.com', password: 'secret123', confirm: 'secret123' }

  it('accepts valid details', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true)
  })

  it.each([
    ['name', { name: '   ' }, 'Enter your name'],
    ['name', { name: 'x'.repeat(101) }, 'Name must be at most 100 characters'],
    ['email', { email: 'asha@' }, 'Enter a valid email address'],
    ['password', { password: 'short', confirm: 'short' }, 'Password must be at least 8 characters'],
    ['password', { password: 'x'.repeat(129), confirm: 'x'.repeat(129) }, 'Password must be at most 128 characters'],
    ['confirm', { confirm: 'different' }, 'Passwords do not match'],
  ])('rejects an invalid %s', (field, override, message) => {
    const result = registerSchema.safeParse({ ...valid, ...override })
    expect(result.success).toBe(false)
    expect(fieldErrors(result.error!)[field]).toBe(message)
  })

  it('reports only the first problem per field', () => {
    const result = registerSchema.safeParse({ ...valid, email: '' })
    expect(fieldErrors(result.error!).email).toBe('Enter a valid email address')
  })
})
