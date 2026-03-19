import { useNavigate } from 'react-router-dom'
import { BottomNav, type BottomNavItem } from '../components/ui/BottomNav'
import { NeonButton } from '../components/ui/NeonButton'
import { TopBar } from '../components/ui/TopBar'
import { remoteAssets } from '../data/assets'
import { usePrototype } from '../prototype/PrototypeContext'

const resultNavItems: BottomNavItem[] = [
  { key: 'home', label: 'Home', icon: 'home', to: '/lobby' },
  { key: 'games', label: 'Games', icon: 'sports_esports', to: '/mode-select' },
  { key: 'rank', label: 'Rank', icon: 'trophy', to: '/result' },
  { key: 'settings', label: 'Settings', icon: 'settings', to: '/profile' },
]

export function ResultPage() {
  const navigate = useNavigate()
  const { clearResult, replayMatch, result } = usePrototype()

  const rows =
    result?.rows ??
    [
      {
        avatar: remoteAssets.resultWinner,
        delta: '+1,500 CR',
        level: 'Level 42 Cyber Elite',
        muted: false,
        name: 'NetRunner_7',
        role: 'Landlord',
        winner: true,
      },
    ]

  const title = result?.title ?? 'VICTORY'
  const titleStyle =
    result?.outcome === 'defeat'
      ? ({
          color: 'rgba(248, 113, 113, 0.92)',
          textShadow: '0 0 18px rgba(248,113,113,0.55)',
        } as const)
      : undefined

  return (
    <div className="route-shell">
      <main
        className="mobile-frame result-screen"
        style={{ backgroundImage: `url(${remoteAssets.resultBackdrop})` }}
      >
        <TopBar leftIcon="menu" leftTo="/lobby" title="Cyber Doudizhu" />

        <section className="result-main">
          <div className="result-stars" aria-hidden="true">
            <span style={{ top: '25%', left: '25%', width: 8, height: 8, background: 'var(--primary)' }} />
            <span style={{ top: '33%', right: '25%', width: 4, height: 4, background: 'white' }} />
            <span
              style={{
                bottom: '50%',
                left: '33%',
                width: 8,
                height: 8,
                background: 'rgba(13,185,242,0.6)',
                transform: 'rotate(45deg)',
                borderRadius: 0,
              }}
            />
            <span
              style={{
                top: '50%',
                right: '33%',
                width: 12,
                height: 12,
                border: '1px solid rgba(13,185,242,0.4)',
                borderRadius: 0,
              }}
            />
          </div>

          <h1 className="result-title" style={titleStyle}>
            {title}
          </h1>

          <div className="result-layout">
            <aside className="result-illustration">
              <div className="result-illustration__halo" />
              <img alt="Result pilot" src={remoteAssets.resultPilot} />
            </aside>

            <section className="result-board">
              <header className="result-board__head">Battle Results</header>
              <div className="result-board__body">
                {rows.map((row) => (
                  <article
                    key={`${row.name}-${row.delta}`}
                    className={`result-row ${row.winner ? 'result-row--winner' : ''}`}
                  >
                    <div className={`result-row__avatar ${row.muted ? 'is-muted' : ''}`}>
                      <img alt={row.name} src={row.avatar} />
                      {row.winner ? (
                        <span className="result-row__medal">
                          <span className="material-symbols-outlined" style={{ fontSize: '1.1rem' }}>
                            star
                          </span>
                        </span>
                      ) : null}
                    </div>
                    <div className="result-row__meta">
                      <div className="result-row__name">
                        <span>{row.name}</span>
                        {row.role ? <span className="result-row__role">{row.role}</span> : null}
                      </div>
                      <div className={`result-row__sub ${row.muted ? 'is-muted' : ''}`}>
                        {row.level}
                      </div>
                    </div>
                    <div
                      className={`result-row__delta ${row.delta.startsWith('-') ? 'is-negative' : ''}`}
                    >
                      {row.delta}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </section>

        <section className="result-actions">
          <NeonButton
            fullWidth
            icon="play_arrow"
            onClick={() => {
              replayMatch()
              navigate('/game')
            }}
          >
            Play Again
          </NeonButton>
          <NeonButton
            fullWidth
            icon="grid_view"
            onClick={() => {
              clearResult()
              navigate('/lobby')
            }}
            variant="ghost"
          >
            Back to Lobby
          </NeonButton>
        </section>

        <BottomNav activeKey="home" items={resultNavItems} />
      </main>
    </div>
  )
}
