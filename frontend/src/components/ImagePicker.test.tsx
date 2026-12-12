import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ImagePicker from './ImagePicker'
import * as imageLib from '../lib/image'

vi.mock('../lib/image', async (importOriginal) => ({
  ...(await importOriginal<typeof imageLib>()),
  prepareImage: vi.fn(),
}))

const png = new File(['x'], 'poster.png', { type: 'image/png' })

describe('ImagePicker', () => {
  it('prepares a chosen picture and shows a preview', async () => {
    vi.mocked(imageLib.prepareImage).mockResolvedValue('data:image/jpeg;base64,AAAA')
    const onChange = vi.fn()
    render(<ImagePicker value={null} onChange={onChange} />)

    await userEvent.upload(screen.getByLabelText(/event picture/i), png)

    expect(imageLib.prepareImage).toHaveBeenCalledWith(png)
    expect(onChange).toHaveBeenCalledWith('data:image/jpeg;base64,AAAA')
  })

  it('shows the current picture with a remove button', async () => {
    const onChange = vi.fn()
    render(<ImagePicker value="/api/events/e1/image?v=1" onChange={onChange} />)

    expect(screen.getByRole('img', { name: /event picture preview/i })).toHaveAttribute('src', '/api/events/e1/image?v=1')
    await userEvent.click(screen.getByRole('button', { name: /remove picture/i }))
    expect(onChange).toHaveBeenCalledWith(null)
  })

  it('explains why a file cannot be used', async () => {
    const onChange = vi.fn()
    render(<ImagePicker value={null} onChange={onChange} />)

    await userEvent.upload(screen.getByLabelText(/event picture/i), new File(['x'], 'anim.gif', { type: 'image/gif' }), {
      applyAccept: false,
    })

    expect(screen.getByRole('alert')).toHaveTextContent('Choose a JPEG, PNG or WebP image')
    expect(onChange).not.toHaveBeenCalled()
  })
})
