import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BottomNav, type BottomNavItem } from '../components/ui/BottomNav'
import { NeonButton } from '../components/ui/NeonButton'
import { presetAvatars } from '../data/assets'
import { usePrototype } from '../prototype/PrototypeContext'

const profileNavItems: BottomNavItem[] = [
  { key: 'game', label: 'Game', icon: 'sports_esports', to: '/game' },
  { key: 'shop', label: 'Shop', icon: 'shopping_cart', to: '/lobby' },
  { key: 'profile', label: 'Profile', icon: 'person', to: '/profile' },
  { key: 'social', label: 'Social', icon: 'group', to: '/lobby' },
]

export function ProfilePage() {
  const { profile, setProfileAvatar } = usePrototype()
  const [selectedAvatar, setSelectedAvatar] = useState(profile.avatarUrl)
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    setProfileAvatar(selectedAvatar)
    setSaved(true)
    window.setTimeout(() => setSaved(false), 1600)
  }

  return (
    <div className="route-shell">
      <header className="top-bar">
        <div className="top-bar__edge">
          <Link className="top-bar__icon" to="/lobby">
            <span className="material-symbols-outlined">arrow_back</span>
          </Link>
        </div>
        <div className="top-bar__center" style={{ alignItems: 'flex-start', textAlign: 'left' }}>
          <div className="top-bar__title" style={{ fontSize: '1.15rem', letterSpacing: '-0.02em' }}>
            Cyber Doudizhu
          </div>
        </div>
        <div
          className="top-bar__edge"
          style={{ width: 'auto', minWidth: 'auto', gap: 16, justifyContent: 'flex-end' }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <span
              style={{
                color: 'var(--primary)',
                fontSize: '0.58rem',
                fontWeight: 700,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
              }}
            >
              Status
            </span>
            <span style={{ color: 'var(--success)', fontSize: '0.75rem', fontWeight: 500 }}>
              Online
            </span>
          </div>
          <Link className="top-bar__icon" to="/mode-select">
            <span className="material-symbols-outlined">settings</span>
          </Link>
        </div>
      </header>

      <main className="wide-frame profile-screen__main">
        <section className="glass-panel profile-hero">
          <span className="profile-hero__accent" />
          <div className="profile-avatar">
            <div className="profile-avatar__frame">
              <img alt="当前头像" src={selectedAvatar} />
            </div>
            <div className="profile-avatar__badge">ELITE</div>
          </div>

          <div className="profile-stats">
            <div>
              <h1 className="profile-name">{profile.name}</h1>
              <p className="profile-rank">RANK: MASTER HACKER</p>
            </div>

            <div className="stats-grid">
              <div className="stat-box">
                <div className="stat-box__label">Win Rate</div>
                <div className="stat-box__value">65%</div>
              </div>
              <div className="stat-box">
                <div className="stat-box__label">High Score</div>
                <div className="stat-box__value">50K</div>
              </div>
              <div className="stat-box">
                <div className="stat-box__label">VIP Level</div>
                <div className="stat-box__value">LV.3</div>
              </div>
            </div>

            <div className="progress-panel">
              <div className="progress-panel__meta">
                <span className="progress-panel__label">Progress to Level 4</span>
                <span>750 / 1000 XP</span>
              </div>
              <div className="progress-track">
                <div className="progress-track__value" style={{ width: '75%' }} />
              </div>
            </div>
          </div>
        </section>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="section-head">
            <h2 className="section-head__title">Preset Avatars</h2>
            <div className="section-head__line" />
            <span className="section-head__meta">COLLECTION: 12/48</span>
          </div>

          <div className="avatar-grid">
            {presetAvatars.map((avatar) => {
              const isSelected = avatar === selectedAvatar

              return (
                <button
                  key={avatar}
                  className={`avatar-tile ${isSelected ? 'is-selected' : 'is-idle'}`}
                  onClick={() => setSelectedAvatar(avatar)}
                  type="button"
                >
                  <img alt="头像候选" src={avatar} />
                </button>
              )
            })}

            {Array.from({ length: 3 }).map((_, index) => (
              <button key={`locked-${index}`} className="avatar-tile is-idle" type="button">
                <div className="avatar-tile__locked">
                  <span className="material-symbols-outlined" style={{ fontSize: '2.2rem' }}>
                    lock
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section>
          <NeonButton fullWidth icon={saved ? 'verified' : undefined} onClick={handleSave}>
            {saved ? 'Profile Saved' : 'Save Profile'}
          </NeonButton>
          <p
            style={{
              textAlign: 'center',
              marginTop: 16,
              color: 'rgba(13, 185, 242, 0.4)',
              fontSize: '0.62rem',
              letterSpacing: '0.24em',
              textTransform: 'uppercase',
            }}
          >
            Security protocol enabled // Connection stable
          </p>
        </section>
      </main>

      <BottomNav activeKey="profile" items={profileNavItems} />
    </div>
  )
}
