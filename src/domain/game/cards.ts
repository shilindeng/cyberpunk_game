export type Suit = 'spade' | 'club' | 'heart' | 'diamond' | 'black-joker' | 'red-joker'

export type Rank =
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | 'J'
  | 'Q'
  | 'K'
  | 'A'
  | '2'
  | 'SJ'
  | 'BJ'

export type DomainCard = {
  id: string
  rank: Rank
  suit: Suit
  value: number
}

const standardRanks: Rank[] = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2']
const standardSuits: Suit[] = ['spade', 'club', 'heart', 'diamond']

export const rankValueMap: Record<Rank, number> = {
  '3': 3,
  '4': 4,
  '5': 5,
  '6': 6,
  '7': 7,
  '8': 8,
  '9': 9,
  '10': 10,
  J: 11,
  Q: 12,
  K: 13,
  A: 14,
  '2': 15,
  SJ: 16,
  BJ: 17,
}

const suitOrderMap: Record<Suit, number> = {
  spade: 0,
  club: 1,
  heart: 2,
  diamond: 3,
  'black-joker': 4,
  'red-joker': 5,
}

export function createDeck(): DomainCard[] {
  const deck: DomainCard[] = []

  for (const rank of standardRanks) {
    for (const suit of standardSuits) {
      deck.push({
        id: `${rank}-${suit}`,
        rank,
        suit,
        value: rankValueMap[rank],
      })
    }
  }

  deck.push({
    id: 'joker-black',
    rank: 'SJ',
    suit: 'black-joker',
    value: rankValueMap.SJ,
  })
  deck.push({
    id: 'joker-red',
    rank: 'BJ',
    suit: 'red-joker',
    value: rankValueMap.BJ,
  })

  return deck
}

export function shuffleDeck(cards: DomainCard[]): DomainCard[] {
  const next = [...cards]

  for (let index = next.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    ;[next[index], next[randomIndex]] = [next[randomIndex], next[index]]
  }

  return next
}

export function sortCards(cards: DomainCard[]): DomainCard[] {
  return [...cards].sort((left, right) => {
    if (left.value !== right.value) {
      return right.value - left.value
    }

    return suitOrderMap[right.suit] - suitOrderMap[left.suit]
  })
}

export function dealLandlordHands(cards: DomainCard[]) {
  const player = sortCards(cards.slice(0, 17))
  const left = sortCards(cards.slice(17, 34))
  const right = sortCards(cards.slice(34, 51))
  const kitty = sortCards(cards.slice(51, 54))

  return {
    kitty,
    left,
    player,
    right,
  }
}
