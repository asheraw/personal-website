// Card order on the Link page. A pinned card keeps its slot: adding, deleting and moving only
// shuffle the unpinned cards around it. The live page renders the array as saved, so none of
// this needs to exist on the public side.
type Card = {_key: string; pinned?: boolean}

// Put the pinned cards of `before` back at their old positions among the `loose` (unpinned) ones.
function keepPinned<T extends Card>(before: T[], loose: T[]): T[] {
  const out = [...loose]
  before.forEach((card, i) => {
    if (card.pinned) out.splice(Math.min(i, out.length), 0, card)
  })
  return out
}

const unpinned = <T extends Card>(cards: T[]) => cards.filter((c) => !c.pinned)

export function addCard<T extends Card>(cards: T[], card: T): T[] {
  return keepPinned(cards, [card, ...unpinned(cards)])
}

export function removeCard<T extends Card>(cards: T[], key: string): T[] {
  const before = cards.map((c) => (c._key === key ? {...c, pinned: false} : c))
  return keepPinned(
    before,
    unpinned(cards).filter((c) => c._key !== key),
  )
}

// Moves an unpinned card to where another unpinned card is. Pinned cards neither move nor get displaced.
export function moveCard<T extends Card>(cards: T[], fromKey: string, toKey: string): T[] {
  const loose = unpinned(cards)
  const from = loose.findIndex((c) => c._key === fromKey)
  const to = loose.findIndex((c) => c._key === toKey)
  if (from === -1 || to === -1 || from === to) return cards
  loose.splice(to, 0, ...loose.splice(from, 1))
  return keepPinned(cards, loose)
}
