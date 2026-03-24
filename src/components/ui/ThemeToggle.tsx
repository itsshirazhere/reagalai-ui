import { motion } from 'framer-motion'
import { Sun, Moon } from 'lucide-react'
import { useAppStore } from '../../store'
import { cn } from '../../lib/utils'

interface ThemeToggleProps {
  className?: string
  size?: 'sm' | 'md'
}

export default function ThemeToggle({ className, size = 'md' }: ThemeToggleProps) {
  const { theme, toggleTheme } = useAppStore()
  const isDark = theme === 'dark'
  const iconSize = size === 'sm' ? 14 : 18
  const btnSize = size === 'sm' ? 'w-8 h-8' : 'w-9 h-9'

  return (
    <motion.button
      onClick={toggleTheme}
      whileTap={{ scale: 0.9, rotate: 15 }}
      className={cn(
        'flex items-center justify-center rounded-xl',
        'bg-surface-2 dark:bg-dark-surface2',
        'border border-surface-border dark:border-dark-border',
        'text-surface-text2 dark:text-dark-text2',
        'hover:text-brand-600 dark:hover:text-brand-400',
        'transition-colors duration-200',
        btnSize,
        className,
      )}
      aria-label="Toggle theme"
    >
      <motion.div
        key={isDark ? 'dark' : 'light'}
        initial={{ rotate: -90, opacity: 0 }}
        animate={{ rotate: 0, opacity: 1 }}
        exit={{ rotate: 90, opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        {isDark ? <Sun size={iconSize} /> : <Moon size={iconSize} />}
      </motion.div>
    </motion.button>
  )
}
