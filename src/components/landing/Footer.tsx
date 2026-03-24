import { Link } from 'react-router-dom'
import { Zap, Github, Twitter } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-surface-border dark:border-dark-border bg-surface dark:bg-dark-surface py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-600 to-accent-600 flex items-center justify-center shadow-brand">
              <Zap size={16} className="text-white" />
            </div>
            <span className="font-bold text-lg text-surface-text dark:text-dark-text">
              Reagal AI
            </span>
          </Link>

          {/* Links */}
          <div className="flex items-center gap-6">
            {['Features', 'Docs', 'Privacy', 'Terms'].map((link) => (
              <a
                key={link}
                href="#"
                className="text-sm text-surface-text2 dark:text-dark-text2 hover:text-surface-text dark:hover:text-dark-text transition-colors"
              >
                {link}
              </a>
            ))}
          </div>

          {/* Social */}
          <div className="flex items-center gap-3">
            <a
              href="#"
              className="p-2 rounded-lg text-surface-text2 dark:text-dark-text2 hover:text-surface-text dark:hover:text-dark-text hover:bg-surface-2 dark:hover:bg-dark-surface2 transition-colors"
            >
              <Github size={18} />
            </a>
            <a
              href="#"
              className="p-2 rounded-lg text-surface-text2 dark:text-dark-text2 hover:text-surface-text dark:hover:text-dark-text hover:bg-surface-2 dark:hover:bg-dark-surface2 transition-colors"
            >
              <Twitter size={18} />
            </a>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-surface-border dark:border-dark-border text-center">
          <p className="text-xs text-surface-text2 dark:text-dark-text2">
            © {new Date().getFullYear()} Reagal AI. Built with AI for sales teams.
          </p>
        </div>
      </div>
    </footer>
  )
}
