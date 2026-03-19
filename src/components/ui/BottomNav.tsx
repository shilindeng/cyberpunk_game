import { Link } from 'react-router-dom'

export type BottomNavItem = {
  key: string
  label: string
  icon: string
  to: string
  featured?: boolean
}

type BottomNavProps = {
  items: BottomNavItem[]
  activeKey: string
}

export function BottomNav({ items, activeKey }: BottomNavProps) {
  return (
    <nav className="bottom-nav">
      {items.map((item) => {
        const itemClassName = [
          'bottom-nav__item',
          item.key === activeKey ? 'is-active' : '',
          item.featured ? 'bottom-nav__item--featured' : '',
        ]
          .filter(Boolean)
          .join(' ')

        return (
          <Link key={item.key} className={itemClassName} to={item.to}>
            <span className="bottom-nav__icon-wrap">
              <span className="material-symbols-outlined">{item.icon}</span>
            </span>
            <span className="bottom-nav__label">{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
