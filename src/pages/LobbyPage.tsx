import { useNavigate } from 'react-router-dom'
import { BottomNav, type BottomNavItem } from '../components/ui/BottomNav'
import { remoteAssets } from '../data/assets'
import { usePrototype } from '../prototype/PrototypeContext'

const lobbyNavItems: BottomNavItem[] = [
  { key: 'shop', label: 'Shop', icon: 'shopping_cart', to: '/lobby' },
  { key: 'rankings', label: 'Rankings', icon: 'trophy', to: '/result' },
  { key: 'profile', label: 'Profile', icon: 'person', to: '/profile', featured: true },
  { key: 'settings', label: 'Settings', icon: 'settings', to: '/mode-select' },
]

export function LobbyPage() {
  const navigate = useNavigate()
  const { authMode, profile } = usePrototype()

  return (
    <div className="route-shell">
      <main className="mobile-frame lobby-screen">
        <div className="lobby-screen__grid" />
        <header className="lobby-header">
          <div className="lobby-header__row">
            <div className="lobby-header__profile">
              <div style={{ position: 'relative' }}>
                <div className="avatar-ring">
                  <div className="avatar-ring__inner">
                    <img alt={profile.name} src={profile.avatarUrl} />
                  </div>
                </div>
                <span className="online-badge">Online</span>
              </div>
              <div>
                <h2 style={{ color: 'var(--primary)', fontSize: '1.1rem', fontWeight: 700 }}>
                  {profile.name}
                </h2>
                <p
                  style={{
                    color: 'rgba(13, 185, 242, 0.7)',
                    fontSize: '0.75rem',
                    fontWeight: 500,
                    marginTop: 4,
                  }}
                >
                  {profile.levelLabel}
                  {authMode ? ` · ${authMode === 'google' ? 'Google' : 'Guest'}` : ''}
                </p>
              </div>
            </div>
            <div className="wallet-chip">
              <span className="material-symbols-outlined">monetization_on</span>
              <span>{profile.credits.toLocaleString()}</span>
            </div>
          </div>
        </header>

        <section className="lobby-main">
          <button className="hero-entry" onClick={() => navigate('/mode-select')} type="button">
            <div
              className="hero-entry__bg"
              style={{ backgroundImage: `url(${remoteAssets.lobbyHero})` }}
            />
            <div className="hero-entry__shade" />
            <div className="hero-entry__content">
              <span className="hero-entry__tag">HOT MODE</span>
              <h3 className="hero-entry__title">TRIO LANDLORD</h3>
              <p className="hero-entry__subtitle">CORE 3-PLAYER PROTOCOL</p>
              <span className="hero-entry__cta">
                <span>START SYSTEM</span>
                <span className="material-symbols-outlined">bolt</span>
              </span>
            </div>
            <span className="hero-entry__pulse" />
          </button>

          <section className="disabled-entry">
            <div className="disabled-entry__content">
              <div>
                <h3
                  style={{
                    color: 'rgba(13, 185, 242, 0.6)',
                    fontSize: '1.35rem',
                    fontWeight: 900,
                    letterSpacing: '-0.04em',
                  }}
                >
                  MORE GAMES
                </h3>
                <p
                  style={{
                    color: 'rgba(13, 185, 242, 0.42)',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    letterSpacing: '0.2em',
                    marginTop: 4,
                  }}
                >
                  ACCESS RESTRICTED
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    color: 'rgba(13, 185, 242, 0.42)',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                  }}
                >
                  Coming Soon
                </span>
                <span className="material-symbols-outlined">lock</span>
              </div>
            </div>
          </section>

          <aside className="glass-panel update-banner">
            <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>
              campaign
            </span>
            <p
              style={{
                color: 'rgba(13, 185, 242, 0.8)',
                fontSize: '0.78rem',
                fontWeight: 500,
              }}
            >
              Update: v4.2.0 &quot;Neon Tides&quot; now live. New ranking season starts
              00:00 UTC.
            </p>
          </aside>
        </section>

        <BottomNav activeKey="profile" items={lobbyNavItems} />
      </main>
    </div>
  )
}
