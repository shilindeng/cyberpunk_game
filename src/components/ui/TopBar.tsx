import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

type TopBarProps = {
  title: string
  subtitle?: string
  leftIcon?: string
  leftTo?: string
  rightIcon?: string
  rightTo?: string
  rightContent?: ReactNode
}

export function TopBar({
  title,
  subtitle,
  leftIcon = 'arrow_back',
  leftTo,
  rightContent,
  rightIcon,
  rightTo,
}: TopBarProps) {
  return (
    <header className="top-bar">
      <div className="top-bar__edge">
        {leftTo ? (
          <Link className="top-bar__icon" to={leftTo}>
            <span className="material-symbols-outlined">{leftIcon}</span>
          </Link>
        ) : (
          <div />
        )}
      </div>
      <div className="top-bar__center">
        <div className="top-bar__title">{title}</div>
        {subtitle ? (
          <div className="top-bar__subtitle">
            <span className="top-bar__dot" />
            <span>{subtitle}</span>
          </div>
        ) : null}
      </div>
      <div className="top-bar__edge">
        {rightContent ? (
          rightContent
        ) : rightTo && rightIcon ? (
          <Link className="top-bar__icon" to={rightTo}>
            <span className="material-symbols-outlined">{rightIcon}</span>
          </Link>
        ) : (
          <div />
        )}
      </div>
    </header>
  )
}
