// @vitest-environment jsdom
import { act, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { WatchlistProvider, useWatchlist, type WatchlistProduct } from './watchlist-provider'

const KEY = 'elonas-toys-watchlist'
const teddy: WatchlistProduct = {
  id: 'p001',
  name: 'Teddy Bear Plush',
  price: 25,
  image: '/images/placeholder-bear-card.png',
}

function Probe() {
  const { items, count, toggle } = useWatchlist()
  return (
    <>
      <span data-testid="count">{count}</span>
      <span data-testid="ids">{items.map((item) => item.id).join(',')}</span>
      <button onClick={() => toggle(teddy)}>save</button>
    </>
  )
}

describe('watchlist provider', () => {
  it('reflects saved items and syncs changes from other tabs', async () => {
    localStorage.clear()
    render(
      <WatchlistProvider>
        <Probe />
      </WatchlistProvider>
    )

    expect(screen.getByTestId('count').textContent).toBe('0')

    await act(async () => {
      screen.getByText('save').click()
    })
    expect(screen.getByTestId('ids').textContent).toBe('p001')
    expect(JSON.parse(localStorage.getItem(KEY) ?? '[]')).toHaveLength(1)

    act(() => {
      localStorage.setItem(
        KEY,
        JSON.stringify([{ ...teddy, id: 'p002', name: 'Race Car' }])
      )
      window.dispatchEvent(new StorageEvent('storage', { key: KEY }))
    })
    expect(screen.getByTestId('ids').textContent).toBe('p002')
  })
})
