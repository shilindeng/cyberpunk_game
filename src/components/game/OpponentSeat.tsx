type OpponentSeatProps = {
  avatarUrl: string
  cardCount: number
  credits: string
  roleBadge?: string | null
  side: 'left' | 'right'
}

export function OpponentSeat({
  avatarUrl,
  cardCount,
  credits,
  roleBadge,
  side,
}: OpponentSeatProps) {
  return (
    <div className={`opponent-seat opponent-seat--${side}`}>
      <div className="opponent-seat__avatar-wrap">
        <div className="opponent-seat__avatar">
          <img alt="" src={avatarUrl} />
        </div>
        {roleBadge ? (
          <span
            style={{
              position: 'absolute',
              top: -8,
              left: side === 'left' ? -8 : 'auto',
              right: side === 'right' ? -8 : 'auto',
              background: roleBadge === 'Landlord' ? 'var(--pink-red)' : 'rgba(13,185,242,0.16)',
              color: roleBadge === 'Landlord' ? 'white' : 'var(--primary)',
              borderRadius: 4,
              border: roleBadge === 'Landlord' ? 'none' : '1px solid rgba(13,185,242,0.3)',
              padding: '2px 6px',
              fontSize: '0.5rem',
              fontWeight: 800,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            {roleBadge}
          </span>
        ) : null}
        <span className="opponent-seat__counter">{cardCount}</span>
      </div>
      <div className="opponent-seat__score">{credits}</div>
    </div>
  )
}
