import type { CSSProperties } from 'react'

type GameCardProps = {
  rank: string
  suitIcon: string
  tone: 'cyan' | 'pink'
  compact?: boolean
  imageUrl?: string
  artIcon?: string
  selected?: boolean
  style?: CSSProperties
  onClick?: () => void
}

export function GameCard({
  artIcon,
  compact,
  imageUrl,
  onClick,
  rank,
  selected,
  style,
  suitIcon,
  tone,
}: GameCardProps) {
  const suitLabelMap: Record<string, string> = {
    change_history: '♠',
    cloud: '♣',
    favorite: '♥',
    diamond: '♦',
    theater_comedy: 'SJ',
    workspace_premium: 'BJ',
  }

  const cardClassName = [
    'game-card',
    compact ? 'game-card--compact' : '',
    `game-card--${tone}`,
    selected ? 'is-selected' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button className={cardClassName} onClick={onClick} style={style} type="button">
      <span className="game-card__corner">
        <span className="game-card__rank">{rank}</span>
        <span className="game-card__symbol">{suitLabelMap[suitIcon] ?? suitIcon}</span>
      </span>
      <span className="game-card__body">
        {imageUrl ? (
          <img alt="" src={imageUrl} />
        ) : artIcon ? (
          <span className="game-card__art material-symbols-outlined">{artIcon}</span>
        ) : null}
      </span>
      <span className="game-card__corner game-card__corner--mirror" aria-hidden="true">
        <span className="game-card__rank">{rank}</span>
        <span className="game-card__symbol">{suitLabelMap[suitIcon] ?? suitIcon}</span>
      </span>
    </button>
  )
}
