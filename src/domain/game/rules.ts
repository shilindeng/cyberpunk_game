import type { DomainCard } from './cards'

export type PlayPatternType =
  | 'single'
  | 'pair'
  | 'triple'
  | 'triple-single'
  | 'triple-pair'
  | 'straight'
  | 'pair-straight'
  | 'triple-straight'
  | 'airplane-single'
  | 'airplane-pair'
  | 'four-two-singles'
  | 'four-two-pairs'
  | 'bomb'
  | 'rocket'

export type PlayPattern = {
  cards: DomainCard[]
  label: string
  length: number
  type: PlayPatternType
  value: number
}

type RankGroup = {
  cards: DomainCard[]
  count: number
  value: number
}

function buildRankGroups(cards: DomainCard[]): RankGroup[] {
  const groups = new Map<number, DomainCard[]>()

  for (const card of cards) {
    const current = groups.get(card.value) ?? []
    current.push(card)
    groups.set(card.value, current)
  }

  return [...groups.entries()]
    .map(([value, groupedCards]) => ({
      cards: groupedCards.sort((left, right) => left.id.localeCompare(right.id)),
      count: groupedCards.length,
      value,
    }))
    .sort((left, right) => left.value - right.value)
}

function isConsecutive(values: number[]) {
  if (values.length <= 1) {
    return true
  }

  for (let index = 1; index < values.length; index += 1) {
    if (values[index] !== values[index - 1] + 1) {
      return false
    }
  }

  return true
}

function withoutHighRanks(values: number[]) {
  return values.every((value) => value < 15)
}

function createPattern(
  cards: DomainCard[],
  type: PlayPatternType,
  value: number,
  label: string,
): PlayPattern {
  return {
    cards,
    label,
    length: cards.length,
    type,
    value,
  }
}

function combinations<T>(items: T[], size: number): T[][] {
  if (size === 0) {
    return [[]]
  }

  if (size > items.length) {
    return []
  }

  if (size === 1) {
    return items.map((item) => [item])
  }

  const result: T[][] = []

  for (let index = 0; index <= items.length - size; index += 1) {
    const head = items[index]
    const tails = combinations(items.slice(index + 1), size - 1)
    for (const tail of tails) {
      result.push([head, ...tail])
    }
  }

  return result
}

function rangeSequences(values: number[], minLength: number) {
  const sequences: number[][] = []

  for (let start = 0; start < values.length; start += 1) {
    for (let end = start + minLength; end <= values.length; end += 1) {
      const slice = values.slice(start, end)
      if (!isConsecutive(slice)) {
        break
      }

      sequences.push(slice)
    }
  }

  return sequences
}

function classifyTripleAttachments(groups: RankGroup[], cards: DomainCard[]) {
  if (cards.length === 4 && groups.length === 2) {
    const triple = groups.find((group) => group.count === 3)
    if (triple) {
      return createPattern(cards, 'triple-single', triple.value, `Triple ${triple.value} with single`)
    }
  }

  if (cards.length === 5 && groups.length === 2) {
    const triple = groups.find((group) => group.count === 3)
    const pair = groups.find((group) => group.count === 2)
    if (triple && pair) {
      return createPattern(cards, 'triple-pair', triple.value, `Triple ${triple.value} with pair`)
    }
  }

  return null
}

function classifyFourAttachments(groups: RankGroup[], cards: DomainCard[]) {
  if (cards.length === 6 && groups.length === 3) {
    const quad = groups.find((group) => group.count === 4)
    if (quad) {
      return createPattern(cards, 'four-two-singles', quad.value, `Bomb ${quad.value} with two singles`)
    }
  }

  if (cards.length === 8 && groups.length === 3) {
    const quad = groups.find((group) => group.count === 4)
    const pairs = groups.filter((group) => group.count === 2)
    if (quad && pairs.length === 2) {
      return createPattern(cards, 'four-two-pairs', quad.value, `Bomb ${quad.value} with two pairs`)
    }
  }

  return null
}

function classifySequence(groups: RankGroup[], cards: DomainCard[]) {
  const values = groups.map((group) => group.value)
  const allSingles = groups.every((group) => group.count === 1)
  const allPairs = groups.every((group) => group.count === 2)
  const allTriples = groups.every((group) => group.count === 3)

  if (!isConsecutive(values) || !withoutHighRanks(values)) {
    return null
  }

  if (allSingles && cards.length >= 5) {
    return createPattern(cards, 'straight', values[values.length - 1], `Straight to ${values[values.length - 1]}`)
  }

  if (allPairs && cards.length >= 6) {
    return createPattern(
      cards,
      'pair-straight',
      values[values.length - 1],
      `Pair straight to ${values[values.length - 1]}`,
    )
  }

  if (allTriples && cards.length >= 6) {
    return createPattern(
      cards,
      'triple-straight',
      values[values.length - 1],
      `Triple straight to ${values[values.length - 1]}`,
    )
  }

  return null
}

function classifyAirplane(groups: RankGroup[], cards: DomainCard[]) {
  const tripleGroups = groups.filter((group) => group.count >= 3 && group.value < 15)
  const tripleValues = tripleGroups.map((group) => group.value)
  const sequences = rangeSequences(tripleValues, 2)

  for (const sequence of sequences) {
    const wingSize = sequence.length
    const tripleCardCount = wingSize * 3

    if (cards.length !== tripleCardCount + wingSize && cards.length !== tripleCardCount + wingSize * 2) {
      continue
    }

    const tripleValueSet = new Set(sequence)
    const attachmentGroups = groups.filter((group) => !tripleValueSet.has(group.value))
    const attachmentCardCount = cards.length - tripleCardCount

    if (attachmentCardCount === wingSize) {
      const attachmentCards = attachmentGroups.flatMap((group) => group.cards.slice(0, Math.min(group.count, 1)))
      if (attachmentGroups.length > 0 && attachmentCards.length === wingSize) {
        return createPattern(
          cards,
          'airplane-single',
          sequence[sequence.length - 1],
          `Airplane with singles to ${sequence[sequence.length - 1]}`,
        )
      }
    }

    if (attachmentCardCount === wingSize * 2) {
      const pairGroups = attachmentGroups.filter((group) => group.count === 2)
      if (pairGroups.length === wingSize) {
        return createPattern(
          cards,
          'airplane-pair',
          sequence[sequence.length - 1],
          `Airplane with pairs to ${sequence[sequence.length - 1]}`,
        )
      }
    }
  }

  return null
}

export function classifyPlay(cards: DomainCard[]): PlayPattern | null {
  if (cards.length === 0) {
    return null
  }

  const groups = buildRankGroups(cards)

  if (cards.length === 1) {
    return createPattern(cards, 'single', cards[0].value, `${cards[0].rank}`)
  }

  if (cards.length === 2) {
    const values = cards.map((card) => card.value).sort((left, right) => left - right)

    if (values[0] === 16 && values[1] === 17) {
      return createPattern(cards, 'rocket', 17, 'Rocket')
    }

    if (groups.length === 1 && groups[0].count === 2) {
      return createPattern(cards, 'pair', cards[0].value, `Pair ${cards[0].rank}`)
    }

    return null
  }

  if (cards.length === 3 && groups.length === 1 && groups[0].count === 3) {
    return createPattern(cards, 'triple', cards[0].value, `Triple ${cards[0].rank}`)
  }

  if (cards.length === 4 && groups.length === 1 && groups[0].count === 4) {
    return createPattern(cards, 'bomb', cards[0].value, `Bomb ${cards[0].rank}`)
  }

  const tripleAttachment = classifyTripleAttachments(groups, cards)
  if (tripleAttachment) {
    return tripleAttachment
  }

  const fourAttachment = classifyFourAttachments(groups, cards)
  if (fourAttachment) {
    return fourAttachment
  }

  const sequence = classifySequence(groups, cards)
  if (sequence) {
    return sequence
  }

  const airplane = classifyAirplane(groups, cards)
  if (airplane) {
    return airplane
  }

  return null
}

function isCompatiblePattern(candidate: PlayPattern, tablePlay: PlayPattern) {
  if (candidate.type !== tablePlay.type) {
    return false
  }

  return candidate.length === tablePlay.length
}

export function canBeatPlay(candidate: PlayPattern, tablePlay: PlayPattern | null): boolean {
  if (!tablePlay) {
    return true
  }

  if (candidate.type === 'rocket') {
    return true
  }

  if (tablePlay.type === 'rocket') {
    return false
  }

  if (candidate.type === 'bomb' && tablePlay.type !== 'bomb') {
    return true
  }

  if (!isCompatiblePattern(candidate, tablePlay)) {
    return false
  }

  return candidate.value > tablePlay.value
}

function takeCards(groups: RankGroup[], values: number[], amount: number) {
  return values.flatMap((value) => {
    const group = groups.find((entry) => entry.value === value)
    return group ? group.cards.slice(0, amount) : []
  })
}

function generateAirplaneCandidates(groups: RankGroup[]) {
  const result: DomainCard[][] = []
  const tripleValues = groups.filter((group) => group.count >= 3 && group.value < 15).map((group) => group.value)
  const sequences = rangeSequences(tripleValues, 2)

  for (const sequence of sequences) {
    const tripleCards = takeCards(groups, sequence, 3)
    result.push(tripleCards)

    const attachmentSingles = groups
      .filter((group) => !sequence.includes(group.value))
      .flatMap((group) => group.cards)
    for (const selection of combinations(attachmentSingles, sequence.length)) {
      result.push([...tripleCards, ...selection])
    }

    const attachmentPairs = groups.filter(
      (group) => !sequence.includes(group.value) && group.count >= 2,
    )
    for (const selection of combinations(attachmentPairs, sequence.length)) {
      result.push([
        ...tripleCards,
        ...selection.flatMap((group) => group.cards.slice(0, 2)),
      ])
    }
  }

  return result
}

function generatePatternCandidates(hand: DomainCard[]): PlayPattern[] {
  const groups = buildRankGroups(hand)
  const patterns = new Map<string, PlayPattern>()

  const addPattern = (cards: DomainCard[]) => {
    const pattern = classifyPlay(cards)
    if (!pattern) {
      return
    }

    const key = `${pattern.type}:${pattern.length}:${pattern.value}:${cards
      .map((card) => card.id)
      .sort()
      .join('|')}`
    patterns.set(key, pattern)
  }

  for (const group of groups) {
    addPattern(group.cards.slice(0, 1))
    if (group.count >= 2) addPattern(group.cards.slice(0, 2))
    if (group.count >= 3) addPattern(group.cards.slice(0, 3))
    if (group.count >= 4) addPattern(group.cards.slice(0, 4))
  }

  for (const tripleGroup of groups.filter((group) => group.count >= 3)) {
    for (const singleGroup of groups.filter((group) => group.value !== tripleGroup.value)) {
      addPattern([...tripleGroup.cards.slice(0, 3), singleGroup.cards[0]])
    }

    for (const pairGroup of groups.filter((group) => group.value !== tripleGroup.value && group.count >= 2)) {
      addPattern([...tripleGroup.cards.slice(0, 3), ...pairGroup.cards.slice(0, 2)])
    }
  }

  for (const quadGroup of groups.filter((group) => group.count >= 4)) {
    const singlePool = groups
      .filter((group) => group.value !== quadGroup.value)
      .flatMap((group) => group.cards.slice(0, 1))

    for (let index = 0; index < singlePool.length; index += 1) {
      for (let next = index + 1; next < singlePool.length; next += 1) {
        addPattern([...quadGroup.cards.slice(0, 4), singlePool[index], singlePool[next]])
      }
    }

    const pairPool = groups.filter((group) => group.value !== quadGroup.value && group.count >= 2)
    for (let index = 0; index < pairPool.length; index += 1) {
      for (let next = index + 1; next < pairPool.length; next += 1) {
        addPattern([
          ...quadGroup.cards.slice(0, 4),
          ...pairPool[index].cards.slice(0, 2),
          ...pairPool[next].cards.slice(0, 2),
        ])
      }
    }
  }

  const singleValues = groups.filter((group) => group.count >= 1 && group.value < 15).map((group) => group.value)
  const pairValues = groups.filter((group) => group.count >= 2 && group.value < 15).map((group) => group.value)
  const tripleValues = groups.filter((group) => group.count >= 3 && group.value < 15).map((group) => group.value)

  for (const values of rangeSequences(singleValues, 5)) {
    addPattern(takeCards(groups, values, 1))
  }

  for (const values of rangeSequences(pairValues, 3)) {
    addPattern(takeCards(groups, values, 2))
  }

  for (const values of rangeSequences(tripleValues, 2)) {
    addPattern(takeCards(groups, values, 3))
  }

  for (const cards of generateAirplaneCandidates(groups)) {
    addPattern(cards)
  }

  return [...patterns.values()].sort((left, right) => {
    const leftWeight = left.type === 'bomb' || left.type === 'rocket' ? 1 : 0
    const rightWeight = right.type === 'bomb' || right.type === 'rocket' ? 1 : 0

    if (leftWeight !== rightWeight) {
      return leftWeight - rightWeight
    }

    if (left.length !== right.length) {
      return left.length - right.length
    }

    return left.value - right.value
  })
}

export function findPlayableMove(hand: DomainCard[], tablePlay: PlayPattern | null): DomainCard[] | null {
  const candidates = generatePatternCandidates(hand)

  if (!tablePlay) {
    return candidates[0]?.cards ?? null
  }

  const candidate = candidates.find((pattern) => canBeatPlay(pattern, tablePlay))
  return candidate?.cards ?? null
}
