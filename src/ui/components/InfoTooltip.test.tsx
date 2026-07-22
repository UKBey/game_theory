import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { InfoTooltip } from './InfoTooltip'

const setup = () =>
  render(<InfoTooltip term="Nash dengesi" explanation="Kimse tek başına kazanç sağlayamaz." />)

const tooltip = () => screen.queryByRole('tooltip')

describe('InfoTooltip', () => {
  it('başlangıçta kapalıdır', () => {
    setup()
    expect(tooltip()).not.toBeInTheDocument()
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false')
  })

  it('dokunmayla açılır ve tekrar dokunmayla kapanır', () => {
    setup()
    const button = screen.getByRole('button')

    // `fireEvent.click` hover simüle etmez — dokunmatik cihazdaki durum tam
    // olarak budur ve bileşenin ilk hâli burada kırılıyordu.
    fireEvent.click(button)
    expect(tooltip()).toBeInTheDocument()

    fireEvent.click(button)
    expect(tooltip()).not.toBeInTheDocument()
  })

  it('fare üzerindeyken tıklamak balonu kaybettirmez', async () => {
    const user = userEvent.setup()
    setup()

    // Fareyle tıklarken imleç zaten üzerdedir; sabitleme kalksa bile hover
    // gösterimi sürer, yani kullanıcı balonun altından kayboluşunu görmez.
    await user.click(screen.getByRole('button'))
    expect(tooltip()).toBeInTheDocument()

    await user.click(screen.getByRole('button'))
    expect(tooltip()).toBeInTheDocument()
  })

  it('fareyle üzerine gelince açılır, ayrılınca kapanır', async () => {
    const user = userEvent.setup()
    setup()

    await user.hover(screen.getByRole('button'))
    expect(tooltip()).toBeInTheDocument()

    await user.unhover(screen.getByRole('button'))
    expect(tooltip()).not.toBeInTheDocument()
  })

  it('tıklanarak sabitlendiyse fare ayrılınca kapanmaz', async () => {
    const user = userEvent.setup()
    setup()

    await user.click(screen.getByRole('button'))
    await user.unhover(screen.getByRole('button'))

    expect(tooltip()).toBeInTheDocument()
  })

  it('klavyeden Enter ile açılır, Escape ile kapanır', async () => {
    const user = userEvent.setup()
    setup()

    await user.tab()
    expect(screen.getByRole('button')).toHaveFocus()

    await user.keyboard('{Enter}')
    expect(tooltip()).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(tooltip()).not.toBeInTheDocument()
  })

  it('odak kaybedilince kapanır', async () => {
    const user = userEvent.setup()
    render(
      <>
        <InfoTooltip term="Nash" explanation="Açıklama" />
        <button type="button">başka</button>
      </>,
    )

    await user.click(screen.getByRole('button', { name: /Nash/ }))
    expect(tooltip()).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'başka' }))
    expect(tooltip()).not.toBeInTheDocument()
  })

  it('açıklamayı düğmeye bağlar', async () => {
    const user = userEvent.setup()
    setup()
    await user.click(screen.getByRole('button'))

    expect(screen.getByRole('button')).toHaveAttribute('aria-describedby', tooltip()!.id)
  })
})
