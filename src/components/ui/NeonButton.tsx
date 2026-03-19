import type { ButtonHTMLAttributes } from 'react'

type NeonButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: string
  variant?: 'primary' | 'ghost'
  fullWidth?: boolean
}

export function NeonButton({
  children,
  className,
  fullWidth,
  icon,
  type = 'button',
  variant = 'primary',
  ...rest
}: NeonButtonProps) {
  const classes = ['neon-button', `neon-button--${variant}`, className ?? '']
    .filter(Boolean)
    .join(' ')

  return (
    <button
      {...rest}
      className={classes}
      style={{ width: fullWidth ? '100%' : undefined, ...rest.style }}
      type={type}
    >
      {icon ? <span className="material-symbols-outlined">{icon}</span> : null}
      <span>{children}</span>
    </button>
  )
}
