import {
  createContext,
  type PropsWithChildren,
  useContext,
  useEffect,
  useState,
} from 'react'
import {
  dealLandlordHands,
  type DomainCard,
  createDeck,
  shuffleDeck,
  sortCards,
} from '../domain/game/cards'
import { canBeatPlay, classifyPlay, findPlayableMove, type PlayPattern } from '../domain/game/rules'
import { remoteAssets } from '../data/assets'

export type AuthMode = 'guest' | 'google' | null
export type MatchMode = 'online' | 'solo'
export type TurnOwner = 'player' | 'left' | 'right'
type CardTone = 'cyan' | 'pink'
type MatchPhase = 'bidding' | 'playing' | 'finished'

export type PrototypeCard = DomainCard & {
  artIcon?: string
  imageUrl?: string
  suitIcon: string
  tone: CardTone
}

type MatchOpponent = {
  avatarUrl: string
  creditsLabel: string
  name: string
}

type BidRecord = {
  bid: number
  owner: TurnOwner
}

export type PrototypeProfile = {
  avatarUrl: string
  credits: number
  levelLabel: string
  name: string
  roleLabel: string
}

type TablePlay = {
  cards: PrototypeCard[]
  owner: TurnOwner
  pattern: PlayPattern
}

type MatchState = {
  bidHistory: BidRecord[]
  bidTurnCount: number
  countdown: number
  discardPile: PrototypeCard[]
  highestBid: number
  highestBidder: TurnOwner | null
  kittyCards: PrototypeCard[]
  landlord: TurnOwner | null
  lastPlay: TablePlay | null
  left: MatchOpponent
  leftHand: PrototypeCard[]
  message: string
  mode: MatchMode
  passStreak: number
  phase: MatchPhase
  playerHand: PrototypeCard[]
  right: MatchOpponent
  rightHand: PrototypeCard[]
  selectedIds: string[]
  turn: TurnOwner
}

export type ResultRow = {
  avatar: string
  delta: string
  level: string
  muted: boolean
  name: string
  role: string | null
  winner: boolean
}

type ResultState = {
  mode: MatchMode
  outcome: 'victory' | 'defeat'
  rows: ResultRow[]
  title: string
}

type PrototypeContextValue = {
  authMode: AuthMode
  clearResult: () => void
  hintSelection: () => void
  match: MatchState | null
  passAllowed: boolean
  passTurn: () => void
  placeBid: (bid: number) => void
  playSelected: () => void
  profile: PrototypeProfile
  replayMatch: () => void
  result: ResultState | null
  setAuthMode: (mode: AuthMode) => void
  setProfileAvatar: (avatarUrl: string) => void
  startMatch: (mode: MatchMode) => void
  toggleCard: (cardId: string) => void
}

const onlineOpponents: Record<'left' | 'right', MatchOpponent> = {
  left: {
    avatarUrl: remoteAssets.opponentFemale,
    creditsLabel: '450k',
    name: 'Cyber-Ghost',
  },
  right: {
    avatarUrl: remoteAssets.opponentRobot,
    creditsLabel: '820k',
    name: 'Neon-Slasher',
  },
}

const soloOpponents: Record<'left' | 'right', MatchOpponent> = {
  left: {
    avatarUrl: remoteAssets.opponentFemale,
    creditsLabel: 'BOT',
    name: 'Ghost-AI',
  },
  right: {
    avatarUrl: remoteAssets.opponentRobot,
    creditsLabel: 'BOT',
    name: 'Forge-AI',
  },
}

const PrototypeContext = createContext<PrototypeContextValue | null>(null)

function toPrototypeCard(card: DomainCard): PrototypeCard {
  const tone: CardTone =
    card.suit === 'heart' || card.suit === 'diamond' || card.suit === 'red-joker'
      ? 'pink'
      : 'cyan'

  const suitIcon =
    card.suit === 'spade'
      ? 'change_history'
      : card.suit === 'club'
        ? 'cloud'
        : card.suit === 'heart'
          ? 'favorite'
          : card.suit === 'diamond'
            ? 'diamond'
            : card.suit === 'black-joker'
              ? 'theater_comedy'
              : 'workspace_premium'

  let artIcon: string | undefined
  let imageUrl: string | undefined

  if (card.rank === 'J') {
    artIcon = 'face'
  } else if (card.rank === 'Q') {
    artIcon = 'face_2'
  } else if (card.rank === 'K') {
    imageUrl = remoteAssets.discardPortrait
  } else if (card.rank === 'SJ') {
    artIcon = 'mood_bad'
  } else if (card.rank === 'BJ') {
    artIcon = 'stars'
  }

  return {
    ...card,
    artIcon,
    imageUrl,
    suitIcon,
    tone,
  }
}

function toPrototypeCards(cards: DomainCard[]) {
  return sortCards(cards).map(toPrototypeCard)
}

function nextTurn(current: TurnOwner): TurnOwner {
  if (current === 'player') return 'left'
  if (current === 'left') return 'right'
  return 'player'
}

function seatRole(match: MatchState | null, seat: TurnOwner) {
  if (!match?.landlord) {
    return null
  }

  return match.landlord === seat ? 'Landlord' : 'Peasant'
}

function handStrength(cards: PrototypeCard[]) {
  const valueCounts = new Map<number, number>()
  let score = 0

  for (const card of cards) {
    valueCounts.set(card.value, (valueCounts.get(card.value) ?? 0) + 1)

    if (card.value >= 16) score += 6
    else if (card.value === 15) score += 4
    else if (card.value >= 13) score += 2
    else if (card.value >= 11) score += 1
  }

  for (const count of valueCounts.values()) {
    if (count === 2) score += 1.2
    if (count === 3) score += 3
    if (count === 4) score += 6
  }

  return score
}

function chooseForcedLandlord(match: MatchState) {
  const scores: Array<{ owner: TurnOwner; score: number }> = [
    { owner: 'player', score: handStrength(match.playerHand) },
    { owner: 'left', score: handStrength(match.leftHand) },
    { owner: 'right', score: handStrength(match.rightHand) },
  ]

  scores.sort((left, right) => right.score - left.score)
  return scores[0].owner
}

function decideAIBid(hand: PrototypeCard[], highestBid: number) {
  const score = handStrength(hand)
  const desiredBid = score >= 34 ? 3 : score >= 25 ? 2 : score >= 18 ? 1 : 0
  return desiredBid > highestBid ? desiredBid : 0
}

function mergeKittyIntoHand(hand: PrototypeCard[], kitty: PrototypeCard[]) {
  return sortCards([...hand, ...kitty]) as PrototypeCard[]
}

function createMatch(mode: MatchMode): MatchState {
  const deck = shuffleDeck(createDeck())
  const dealt = dealLandlordHands(deck)
  const opponents = mode === 'solo' ? soloOpponents : onlineOpponents

  return {
    bidHistory: [],
    bidTurnCount: 0,
    countdown: 15,
    discardPile: [],
    highestBid: 0,
    highestBidder: null,
    kittyCards: toPrototypeCards(dealt.kitty),
    landlord: null,
    lastPlay: null,
    left: { ...opponents.left },
    leftHand: toPrototypeCards(dealt.left),
    message: 'Bidding started. Decide whether to call landlord.',
    mode,
    passStreak: 0,
    phase: 'bidding',
    playerHand: toPrototypeCards(dealt.player),
    right: { ...opponents.right },
    rightHand: toPrototypeCards(dealt.right),
    selectedIds: [],
    turn: 'player',
  }
}

function buildResultRows(
  currentMatch: MatchState | null,
  profile: PrototypeProfile,
  winner: TurnOwner,
): ResultRow[] {
  const playerWon = winner === 'player'
  const leftName = currentMatch?.left.name ?? 'Cyber-Ghost'
  const rightName = currentMatch?.right.name ?? 'Neon-Slasher'
  const leftAvatar = currentMatch?.left.avatarUrl ?? remoteAssets.resultGhost
  const rightAvatar = currentMatch?.right.avatarUrl ?? remoteAssets.resultSlasher

  const playerRole = seatRole(currentMatch, 'player')
  const leftRole = seatRole(currentMatch, 'left')
  const rightRole = seatRole(currentMatch, 'right')

  if (playerWon) {
    return [
      {
        avatar: profile.avatarUrl,
        delta: '+1,500 CR',
        level: 'Level 42 Cyber Elite',
        muted: false,
        name: profile.name,
        role: playerRole,
        winner: true,
      },
      {
        avatar: leftAvatar,
        delta: '-750',
        level: 'Peasant',
        muted: true,
        name: leftName,
        role: leftRole,
        winner: false,
      },
      {
        avatar: rightAvatar,
        delta: '-750',
        level: 'Peasant',
        muted: true,
        name: rightName,
        role: rightRole,
        winner: false,
      },
    ]
  }

  const winnerName = winner === 'left' ? leftName : rightName
  const winnerAvatar = winner === 'left' ? leftAvatar : rightAvatar
  const winnerRole = winner === 'left' ? leftRole : rightRole
  const loserName = winner === 'left' ? rightName : leftName
  const loserAvatar = winner === 'left' ? rightAvatar : leftAvatar
  const loserRole = winner === 'left' ? rightRole : leftRole

  return [
    {
      avatar: winnerAvatar,
      delta: '+900',
      level: 'Peasant',
      muted: false,
      name: winnerName,
      role: winnerRole,
      winner: true,
    },
    {
      avatar: profile.avatarUrl,
      delta: '-500',
      level: profile.levelLabel,
      muted: true,
      name: profile.name,
      role: playerRole,
      winner: false,
    },
    {
      avatar: loserAvatar,
      delta: '+120',
      level: 'Peasant',
      muted: true,
      name: loserName,
      role: loserRole,
      winner: false,
    },
  ]
}

export function PrototypeProvider({ children }: PropsWithChildren) {
  const [authMode, setAuthMode] = useState<AuthMode>(null)
  const [lastMode, setLastMode] = useState<MatchMode>('solo')
  const [profile, setProfile] = useState<PrototypeProfile>({
    avatarUrl: remoteAssets.playerAvatar,
    credits: 1_200_000,
    levelLabel: 'LV.10 Cyber-Squire',
    name: 'NetRunner_7',
    roleLabel: 'Cyber Commander',
  })
  const [match, setMatch] = useState<MatchState | null>(null)
  const [result, setResult] = useState<ResultState | null>(null)

  const finishMatch = (
    winner: TurnOwner,
    mode: MatchMode,
    snapshot: MatchState | null = match,
  ) => {
    const playerWon = winner === 'player'

    setResult({
      mode,
      outcome: playerWon ? 'victory' : 'defeat',
      rows: buildResultRows(snapshot, profile, winner),
      title: playerWon ? 'VICTORY' : 'DEFEAT',
    })

    setMatch((current) =>
      current
        ? {
            ...current,
            message: playerWon
              ? 'You cleared your whole hand.'
              : 'An opponent emptied their hand first.',
            phase: 'finished',
          }
        : current,
    )
  }

  const settleLandlord = (
    snapshot: MatchState,
    owner: TurnOwner,
    bid: number,
    autoAssigned = false,
  ) => {
    const mergedPlayer =
      owner === 'player' ? mergeKittyIntoHand(snapshot.playerHand, snapshot.kittyCards) : snapshot.playerHand
    const mergedLeft =
      owner === 'left' ? mergeKittyIntoHand(snapshot.leftHand, snapshot.kittyCards) : snapshot.leftHand
    const mergedRight =
      owner === 'right' ? mergeKittyIntoHand(snapshot.rightHand, snapshot.kittyCards) : snapshot.rightHand

    return {
      ...snapshot,
      countdown: 15,
      highestBid: bid,
      highestBidder: owner,
      landlord: owner,
      leftHand: mergedLeft,
      message: autoAssigned
        ? `${owner.toUpperCase()} became landlord after all players passed.`
        : `${owner.toUpperCase()} won the bid at ${bid}x and plays first.`,
      passStreak: 0,
      phase: 'playing' as const,
      playerHand: mergedPlayer,
      rightHand: mergedRight,
      selectedIds: [],
      turn: owner,
    }
  }

  const resolveBid = (snapshot: MatchState, owner: TurnOwner, bid: number): MatchState => {
    const nextHighestBid = bid > snapshot.highestBid ? bid : snapshot.highestBid
    const nextHighestBidder = bid > snapshot.highestBid ? owner : snapshot.highestBidder
    const nextHistory = [...snapshot.bidHistory, { bid, owner }]
    const nextTurnCount = snapshot.bidTurnCount + 1

    const bidMessage = bid > 0 ? `${owner.toUpperCase()} called ${bid}x.` : `${owner.toUpperCase()} passed.`
    const nextState: MatchState = {
      ...snapshot,
      bidHistory: nextHistory,
      bidTurnCount: nextTurnCount,
      highestBid: nextHighestBid,
      highestBidder: nextHighestBidder,
      message: bidMessage,
      turn: nextTurn(owner),
    }

    if (bid === 3) {
      return settleLandlord(nextState, owner, bid)
    }

    if (nextTurnCount >= 3) {
      if (nextHighestBidder) {
        return settleLandlord(nextState, nextHighestBidder, nextHighestBid)
      }

      const forcedOwner = chooseForcedLandlord(nextState)
      return settleLandlord(nextState, forcedOwner, 1, true)
    }

    return {
      ...nextState,
      countdown: 15,
    }
  }

  useEffect(() => {
    if (!match || match.phase !== 'bidding' || match.turn === 'player') {
      return
    }

    const timer = window.setTimeout(() => {
      setMatch((current) => {
        if (!current || current.phase !== 'bidding' || current.turn === 'player') {
          return current
        }

        const actingSide = current.turn
        const actingHand = actingSide === 'left' ? current.leftHand : current.rightHand
        const bid = decideAIBid(actingHand, current.highestBid)
        return resolveBid(current, actingSide, bid)
      })
    }, 1100)

    return () => window.clearTimeout(timer)
  }, [match])

  useEffect(() => {
    if (!match || match.phase !== 'playing' || match.turn === 'player') {
      return
    }

    const timer = window.setTimeout(() => {
      setMatch((current) => {
        if (!current || current.phase !== 'playing' || current.turn === 'player') {
          return current
        }

        const actingSide = current.turn
        const handKey = actingSide === 'left' ? 'leftHand' : 'rightHand'
        const actingHand = current[handKey]
        const forcedTablePlay =
          current.lastPlay && current.lastPlay.owner !== actingSide ? current.lastPlay.pattern : null

        if (actingHand.length === 0) {
          finishMatch(actingSide, current.mode, current)
          return current
        }

        const move = findPlayableMove(actingHand, forcedTablePlay)

        if (!move) {
          if (!current.lastPlay) {
            return current
          }

          const nextPassStreak = current.passStreak + 1

          if (nextPassStreak >= 2) {
            return {
              ...current,
              countdown: 15,
              lastPlay: null,
              message: `${current.lastPlay.owner.toUpperCase()} keeps control. New trick.`,
              passStreak: 0,
              turn: current.lastPlay.owner,
            }
          }

          return {
            ...current,
            countdown: 15,
            message: `${current[actingSide].name} passed this round.`,
            passStreak: nextPassStreak,
            turn: nextTurn(actingSide),
          }
        }

        const remainingHand = actingHand.filter(
          (card) => !move.some((playedCard) => playedCard.id === card.id),
        )
        const pattern = classifyPlay(move)

        if (!pattern) {
          return current
        }

        const nextState: MatchState = {
          ...current,
          [handKey]: remainingHand,
          countdown: 15,
          discardPile: toPrototypeCards(move),
          lastPlay: {
            cards: toPrototypeCards(move),
            owner: actingSide,
            pattern,
          },
          message: `${current[actingSide].name} played ${move.map((card) => card.rank).join(' / ')}.`,
          passStreak: 0,
          turn: nextTurn(actingSide),
        }

        if (remainingHand.length === 0) {
          finishMatch(actingSide, current.mode, nextState)
        }

        return nextState
      })
    }, 1100)

    return () => window.clearTimeout(timer)
  }, [match, profile])

  useEffect(() => {
    if (!match || match.turn !== 'player') {
      return
    }

    const timer = window.setInterval(() => {
      setMatch((current) => {
        if (!current || current.turn !== 'player') {
          return current
        }

        if (current.countdown <= 1) {
          if (current.phase === 'bidding') {
            return resolveBid(current, 'player', 0)
          }

          if (!current.lastPlay) {
            return {
              ...current,
              countdown: 15,
              message: 'You are leading. Pick any legal combo.',
            }
          }

          return {
            ...current,
            countdown: 15,
            message: 'Timer expired. System auto-passed for you.',
            selectedIds: [],
            passStreak: current.passStreak + 1,
            turn: 'left',
          }
        }

        return {
          ...current,
          countdown: current.countdown - 1,
        }
      })
    }, 1000)

    return () => window.clearInterval(timer)
  }, [match])

  const startMatch = (mode: MatchMode) => {
    setLastMode(mode)
    setResult(null)
    setMatch(createMatch(mode))
  }

  const replayMatch = () => {
    setResult(null)
    setMatch(createMatch(lastMode))
  }

  const placeBid = (bid: number) => {
    setMatch((current) => {
      if (!current || current.phase !== 'bidding' || current.turn !== 'player') {
        return current
      }

      return resolveBid(current, 'player', bid)
    })
  }

  const toggleCard = (cardId: string) => {
    setMatch((current) => {
      if (!current || current.phase !== 'playing' || current.turn !== 'player') {
        return current
      }

      return {
        ...current,
        selectedIds: current.selectedIds.includes(cardId)
          ? current.selectedIds.filter((value) => value !== cardId)
          : [...current.selectedIds, cardId],
      }
    })
  }

  const hintSelection = () => {
    setMatch((current) => {
      if (!current || current.phase !== 'playing' || current.turn !== 'player') {
        return current
      }

      const tablePattern =
        current.lastPlay && current.lastPlay.owner !== 'player'
          ? current.lastPlay.pattern
          : null
      const move = findPlayableMove(current.playerHand, tablePattern)

      if (!move) {
        return {
          ...current,
          message: 'No legal move found. Consider passing.',
          selectedIds: [],
        }
      }

      return {
        ...current,
        message: `Hint: try ${move.map((card) => card.rank).join(' / ')}.`,
        selectedIds: move.map((card) => card.id),
      }
    })
  }

  const passTurn = () => {
    setMatch((current) => {
      if (!current || current.phase !== 'playing' || current.turn !== 'player') {
        return current
      }

      if (!current.lastPlay || current.lastPlay.owner === 'player') {
        return {
          ...current,
          message: 'You are leading. Pick any legal combo.',
        }
      }

      const nextPassStreak = current.passStreak + 1

      if (nextPassStreak >= 2) {
        return {
          ...current,
          countdown: 15,
          lastPlay: null,
          message: 'You regained control. Play any combo.',
          passStreak: 0,
          selectedIds: [],
          turn: 'player',
        }
      }

      return {
        ...current,
        countdown: 15,
        message: 'You passed this turn.',
        passStreak: nextPassStreak,
        selectedIds: [],
        turn: 'left',
      }
    })
  }

  const playSelected = () => {
    setMatch((current) => {
      if (
        !current ||
        current.phase !== 'playing' ||
        current.turn !== 'player' ||
        current.selectedIds.length === 0
      ) {
        return current
      }

      const selectedCards = current.playerHand.filter((card) =>
        current.selectedIds.includes(card.id),
      )
      const pattern = classifyPlay(selectedCards)

      if (!pattern) {
        return {
          ...current,
          message:
            'Supported now: singles, pairs, triples, straights, pair-straights, triple chains, bombs and common attachments.',
        }
      }

      const tablePattern =
        current.lastPlay && current.lastPlay.owner !== 'player'
          ? current.lastPlay.pattern
          : null

      if (!canBeatPlay(pattern, tablePattern)) {
        return {
          ...current,
          message: 'Selected cards do not beat the current table play.',
        }
      }

      const remainingHand = current.playerHand.filter(
        (card) => !current.selectedIds.includes(card.id),
      )

      const playedCards = toPrototypeCards(selectedCards)

      const nextState: MatchState = {
        ...current,
        countdown: 15,
        discardPile: playedCards,
        lastPlay: {
          cards: playedCards,
          owner: 'player',
          pattern,
        },
        message: `You played ${selectedCards.map((card) => card.rank).join(' / ')}.`,
        passStreak: 0,
        playerHand: remainingHand,
        selectedIds: [],
        turn: 'left',
      }

      if (remainingHand.length === 0) {
        finishMatch('player', current.mode, nextState)
      }

      return nextState
    })
  }

  const clearResult = () => {
    setResult(null)
  }

  const setProfileAvatar = (avatarUrl: string) => {
    setProfile((current) => ({
      ...current,
      avatarUrl,
    }))
  }

  const passAllowed =
    !!match &&
    match.phase === 'playing' &&
    match.turn === 'player' &&
    !!match.lastPlay &&
    match.lastPlay.owner !== 'player'

  return (
    <PrototypeContext.Provider
      value={{
        authMode,
        clearResult,
        hintSelection,
        match,
        passAllowed,
        passTurn,
        placeBid,
        playSelected,
        profile,
        replayMatch,
        result,
        setAuthMode,
        setProfileAvatar,
        startMatch,
        toggleCard,
      }}
    >
      {children}
    </PrototypeContext.Provider>
  )
}

export function usePrototype() {
  const context = useContext(PrototypeContext)

  if (!context) {
    throw new Error('usePrototype must be used within PrototypeProvider')
  }

  return context
}
