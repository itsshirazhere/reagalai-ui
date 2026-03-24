import { cn } from '../../lib/utils'

type Variant = 'default' | 'elevated' | 'bordered' | 'glass'

interface CardProps {
  variant?: Variant
  className?: string
  children: React.ReactNode
  header?: React.ReactNode
  footer?: React.ReactNode
  onClick?: () => void
  hover?: boolean
}

const variantClasses: Record<Variant, string> = {
  default:
    'bg-surface dark:bg-dark-surface border border-surface-border dark:border-dark-border',
  elevated:
    'bg-surface dark:bg-dark-surface shadow-glass dark:shadow-none border border-surface-border/50 dark:border-dark-border/50',
  bordered:
    'bg-surface dark:bg-dark-surface border-2 border-brand-200 dark:border-brand-800',
  glass:
    'glass',
}

export default function Card({
  variant = 'default',
  className,
  children,
  header,
  footer,
  onClick,
  hover = false,
}: CardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'rounded-2xl overflow-hidden transition-all duration-200',
        variantClasses[variant],
        hover && 'hover:-translate-y-1 hover:shadow-brand cursor-pointer',
        onClick && 'cursor-pointer',
        className,
      )}
    >
      {header && (
        <div className="px-6 py-4 border-b border-surface-border dark:border-dark-border">
          {header}
        </div>
      )}
      <div className="p-6">{children}</div>
      {footer && (
        <div className="px-6 py-4 border-t border-surface-border dark:border-dark-border bg-surface-2 dark:bg-dark-surface2">
          {footer}
        </div>
      )}
    </div>
  )
}
