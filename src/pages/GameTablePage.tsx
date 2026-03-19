import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { GameCard } from '../components/game/GameCard'
import { OpponentSeat } from '../components/game/OpponentSeat'
import { BottomNav, type BottomNavItem } from '../components/ui/BottomNav'
import { NeonButton } from '../components/ui/NeonButton'
import { TopBar } from '../components/ui/TopBar'
import { usePrototype } from '../prototype/PrototypeContext'

const gameNavItems: BottomNavItem[] = [
  { key: 'lobby', label: 'Lobby', icon: 'dashboard', to: '/lobby' },
  { key: 'records', label: 'Records', icon: 'history', to: '/result' },
  { key: 'ranks', label: 'Ranks', icon: 'trophy', to: '/result' },
  { key: 'vault', label: 'Vault', icon: 'backpack', to: '/profile' },
]

export function GameTablePage() {
  const navigate = useNavigate()
  const {
    hintSelection,
    match,
    passAllowed,
    passTurn,
    placeBid,
    playSelected,
    profile,
    result,
    toggleCard,
  } = usePrototype()

  useEffect(() => {
    if (result) {
      navigate('/result')
    }
  }, [navigate, result])

  useEffect(() => {
    if (!match) {
      navigate('/mode-select')
    }
  }, [match, navigate])

  if (!match) {
    return null
  }

  const strokeDashoffset = 126 - (match.countdown / 15) * 126
  const roomLabel =
    match.phase === 'bidding'
      ? `Bid ${match.highestBid}x`
      : match.mode === 'solo'
        ? 'Neural Sandbox'
        : 'Room 808-X'
  const isPlayerTurn = match.turn === 'player' && match.phase === 'playing'
  const isPlayerBidding = match.turn === 'player' && match.phase === 'bidding'
  const playerRole = match.landlord === 'player' ? 'Landlord' : match.landlord ? 'Peasant' : 'Bidding'
  const selectedCards = match.playerHand.filter((card) => match.selectedIds.includes(card.id))

  return (
    <div className="route-shell">
      <main className="mobile-frame game-screen">
        <TopBar
          leftTo="/mode-select"
          rightIcon="settings"
          rightTo="/profile"
          subtitle={roomLabel}
          title="Dou Dizhu - Cyber Stakes"
        />

        <section className="game-screen__arena">
          <div className="kitty-cards">
            {match.kittyCards.map((card) => (
              <div key={card.id} className="kitty-card">
                {match.phase === 'bidding' ? (
                  <span className="material-symbols-outlined" style={{ position: 'relative', zIndex: 1 }}>
                    hub
                  </span>
                ) : (
                  <span
                    style={{
                      position: 'relative',
                      zIndex: 1,
                      fontSize: '0.78rem',
                      fontWeight: 800,
                      textShadow: '0 0 8px rgba(13,185,242,0.45)',
                    }}
                  >
                    {card.rank}
                  </span>
                )}
              </div>
            ))}
          </div>

          <div
            style={{
              position: 'absolute',
              top: 84,
              left: 16,
              right: 16,
              zIndex: 4,
              display: 'grid',
              gap: 10,
            }}
          >
            <div
              className="glass-panel"
              style={{
                borderRadius: 999,
                padding: '8px 14px',
                color: 'var(--text-soft)',
                fontSize: '0.72rem',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                textAlign: 'center',
              }}
            >
              {match.message}
            </div>

            {match.phase === 'bidding' ? (
              <div
                className="glass-panel"
                style={{
                  borderRadius: 16,
                  padding: '10px 14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 12,
                  fontSize: '0.72rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                }}
              >
                <span>Highest Bid: {match.highestBid}x</span>
                <span>
                  Lead:{' '}
                  {match.highestBidder ? match.highestBidder.toUpperCase() : 'None'}
                </span>
              </div>
            ) : null}
          </div>

          <div className="arena-field" />

          <div className="discard-pile">
            {match.phase === 'playing' && match.discardPile.length > 0 ? (
              match.discardPile.map((card, index) => (
                <GameCard
                  key={card.id}
                  artIcon={card.artIcon}
                  imageUrl={card.imageUrl}
                  rank={card.rank}
                  style={{
                    transform: index === 1 ? 'rotate(6deg) translateY(-8px)' : undefined,
                  }}
                  suitIcon={card.suitIcon}
                  tone={card.tone}
                />
              ))
            ) : (
              <div
                className="glass-panel"
                style={{
                  borderRadius: 16,
                  minWidth: 190,
                  padding: '18px 24px',
                  textAlign: 'center',
                  color: 'rgba(13,185,242,0.65)',
                  fontSize: '0.72rem',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                }}
              >
                {match.phase === 'bidding' ? 'Landlord bidding in progress' : 'Waiting for opening play'}
              </div>
            )}
          </div>

          <OpponentSeat
            avatarUrl={match.left.avatarUrl}
            cardCount={match.leftHand.length}
            credits={match.left.creditsLabel}
            roleBadge={match.landlord === 'left' ? 'Landlord' : null}
            side="left"
          />
          <OpponentSeat
            avatarUrl={match.right.avatarUrl}
            cardCount={match.rightHand.length}
            credits={match.right.creditsLabel}
            roleBadge={match.landlord === 'right' ? 'Landlord' : null}
            side="right"
          />

          <div className="turn-timer">
            <svg aria-hidden="true" viewBox="0 0 48 48">
              <circle
                cx="24"
                cy="24"
                fill="none"
                r="20"
                stroke="rgba(13, 185, 242, 0.1)"
                strokeWidth="3"
              />
              <circle
                cx="24"
                cy="24"
                fill="none"
                r="20"
                stroke="var(--primary)"
                strokeDasharray="126"
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                strokeWidth="3"
              />
            </svg>
            <span>{match.countdown}</span>
          </div>

          <div className="interaction-area">
            <div className="action-bar">
              {match.phase === 'bidding' ? (
                <>
                  <NeonButton disabled={!isPlayerBidding} onClick={() => placeBid(0)} variant="ghost">
                    Pass
                  </NeonButton>
                  <NeonButton
                    disabled={!isPlayerBidding || match.highestBid >= 1}
                    onClick={() => placeBid(1)}
                  >
                    1x
                  </NeonButton>
                  <NeonButton
                    disabled={!isPlayerBidding || match.highestBid >= 2}
                    onClick={() => placeBid(2)}
                  >
                    2x
                  </NeonButton>
                  <NeonButton
                    disabled={!isPlayerBidding || match.highestBid >= 3}
                    onClick={() => placeBid(3)}
                  >
                    3x
                  </NeonButton>
                </>
              ) : (
                <>
                  <NeonButton disabled={!isPlayerTurn || !passAllowed} onClick={passTurn} variant="ghost">
                    Pass
                  </NeonButton>
                  <NeonButton
                    disabled={!isPlayerTurn || match.selectedIds.length === 0}
                    onClick={playSelected}
                  >
                    Play Cards
                  </NeonButton>
                  <NeonButton disabled={!isPlayerTurn} onClick={hintSelection} variant="ghost">
                    Hint
                  </NeonButton>
                </>
              )}
            </div>

            <div className="hand-zone">
              <div className="hand-preview">
                {selectedCards.length > 0 ? (
                  selectedCards.map((card) => (
                    <span key={card.id} className="hand-preview__chip">
                      <span>{card.rank}</span>
                      <span>{card.suitIcon === 'change_history' ? '♠' : card.suitIcon === 'cloud' ? '♣' : card.suitIcon === 'favorite' ? '♥' : card.suitIcon === 'diamond' ? '♦' : card.suitIcon === 'theater_comedy' ? 'SJ' : 'BJ'}</span>
                    </span>
                  ))
                ) : (
                  <span className="hand-preview__empty">
                    Select cards from the tray below
                  </span>
                )}
              </div>

              <div className="hand-tray">
                <div className="hand-tray__row">
                  {match.playerHand.map((card) => {
                    const isSelected = match.selectedIds.includes(card.id)

                    return (
                      <div key={card.id} className="hand-tray__slot">
                        <GameCard
                          artIcon={card.artIcon}
                          imageUrl={card.imageUrl}
                          onClick={() => toggleCard(card.id)}
                          rank={card.rank}
                          selected={isSelected}
                          suitIcon={card.suitIcon}
                          tone={card.tone}
                        />
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="player-panel">
              <div className="player-panel__avatar-wrap">
                <div className="player-panel__avatar">
                  <img alt={profile.name} src={profile.avatarUrl} />
                </div>
                <span className="player-panel__badge">{playerRole}</span>
              </div>
              <div className="player-panel__meta">
                <div className="player-panel__role">{profile.roleLabel}</div>
                <div className="player-panel__score">{profile.credits.toLocaleString()}</div>
              </div>
              <div className="player-panel__actions">
                <button className="player-panel__mini" type="button">
                  <span className="material-symbols-outlined">chat</span>
                </button>
                <button className="player-panel__mini" type="button">
                  <span className="material-symbols-outlined">emoji_emotions</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        <BottomNav activeKey="lobby" items={gameNavItems} />
      </main>
    </div>
  )
}
