import { useNavigate } from 'react-router-dom'
import { remoteAssets } from '../data/assets'
import { usePrototype } from '../prototype/PrototypeContext'

export function LoginPage() {
  const navigate = useNavigate()
  const { setAuthMode } = usePrototype()

  return (
    <div className="route-shell">
      <main className="mobile-frame login-screen">
        <div
          className="login-screen__bg"
          style={{ backgroundImage: `url(${remoteAssets.loginBackground})` }}
        />
        <div className="login-screen__veil" />
        <div className="login-screen__content">
          <section className="glass-panel login-panel">
            <div style={{ width: '100%' }}>
              <h1 className="login-title">
                <span className="login-title__line">Cyber</span>
                <span className="login-title__line">Doudizhu</span>
              </h1>
              <div className="login-title-rule" />
            </div>

            <div style={{ flex: 1 }} />

            <button
              className="google-button"
              onClick={() => {
                setAuthMode('google')
                navigate('/lobby')
              }}
              type="button"
            >
              <svg aria-hidden="true" height="24" viewBox="0 0 24 24" width="24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09C5.62 13.43 5.49 12.73 5.49 12s.13-1.43.35-2.09V7.07H2.18A11.95 11.95 0 0 0 1 12c0 1.78.43 3.45 1.18 4.93l3.66-2.84Z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
                  fill="#EA4335"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="login-links">
              <button
                className="login-link"
                onClick={() => {
                  setAuthMode('guest')
                  navigate('/lobby')
                }}
                type="button"
              >
                Guest Mode
              </button>
              <div className="login-divider" />
              <button className="login-link login-link--subtle" type="button">
                Terms of Service
              </button>
            </div>
          </section>
          <div className="login-version">v1.0.42_BETA</div>
        </div>
      </main>
    </div>
  )
}
