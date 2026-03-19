import { useNavigate } from 'react-router-dom'
import { BottomNav, type BottomNavItem } from '../components/ui/BottomNav'
import { TopBar } from '../components/ui/TopBar'
import { remoteAssets } from '../data/assets'
import { usePrototype } from '../prototype/PrototypeContext'

const modeNavItems: BottomNavItem[] = [
  { key: 'lobby', label: 'Lobby', icon: 'sports_esports', to: '/lobby' },
  { key: 'arena', label: 'Arena', icon: 'swords', to: '/game' },
  { key: 'shop', label: 'Shop', icon: 'shopping_cart', to: '/lobby' },
  { key: 'profile', label: 'Profile', icon: 'account_circle', to: '/profile' },
]

export function ModeSelectPage() {
  const navigate = useNavigate()
  const { startMatch } = usePrototype()

  return (
    <div className="route-shell">
      <main className="mobile-frame mode-screen">
        <div
          className="mode-screen__backdrop"
          style={{ backgroundImage: `url(${remoteAssets.modeBackdrop})` }}
        />
        <div className="mode-screen__content">
          <TopBar leftIcon="menu" leftTo="/lobby" rightIcon="settings" rightTo="/profile" title="Cyber Doudizhu" />

          <section className="mode-screen__center">
            <div className="mode-modal">
              <div className="mode-modal__corners">
                <span />
                <span />
                <span />
                <span />
              </div>

              <div className="mode-modal__eyebrow">System Protocol</div>
              <h1 className="mode-modal__title">SELECT MODE</h1>
              <div className="mode-modal__rule" />

              <div className="mode-options">
                <button
                  className="mode-option"
                  onClick={() => {
                    startMatch('online')
                    navigate('/game')
                  }}
                  type="button"
                >
                  <div className="mode-option__orb mode-option__orb--magenta">
                    <span className="mode-option__ring is-forward" />
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '2.2rem' }}>
                        public
                      </span>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, marginTop: 4 }}>VS</span>
                    </div>
                  </div>
                  <div className="mode-option__caption">
                    <div className="mode-option__title">ONLINE ARENA</div>
                    <div className="mode-option__sub" style={{ color: 'rgba(255,0,255,0.6)' }}>
                      PvP Matchmaking
                    </div>
                  </div>
                </button>

                <button
                  className="mode-option"
                  onClick={() => {
                    startMatch('solo')
                    navigate('/game')
                  }}
                  type="button"
                >
                  <div className="mode-option__orb mode-option__orb--cyan">
                    <span className="mode-option__ring is-reverse" />
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '2.2rem' }}>
                        psychology
                      </span>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, marginTop: 4 }}>AI</span>
                    </div>
                  </div>
                  <div className="mode-option__caption">
                    <div className="mode-option__title">SOLO TRAINING</div>
                    <div className="mode-option__sub" style={{ color: 'rgba(0,255,255,0.6)' }}>
                      Neural Practice
                    </div>
                  </div>
                </button>
              </div>

              <div className="mode-cancel">
                <button onClick={() => navigate('/lobby')} type="button">
                  Cancel Connection
                </button>
              </div>
            </div>
          </section>

          <BottomNav activeKey="lobby" items={modeNavItems} />
        </div>
      </main>
    </div>
  )
}
