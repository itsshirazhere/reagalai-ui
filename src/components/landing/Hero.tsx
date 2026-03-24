import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Play, Zap, Star, TrendingUp } from 'lucide-react'
import Button from '../ui/Button'

const floatingStats = [
  { icon: <Zap size={14} className="text-brand-400" />, text: '50+ leads per run' },
  { icon: <Star size={14} className="text-amber-400" />, text: 'AI-powered scoring' },
  { icon: <TrendingUp size={14} className="text-emerald-400" />, text: 'Export ready' },
]

// Minimal mock of a lead card for the hero preview
function LeadMockCard() {
  return (
    <div className="glass rounded-2xl p-4 w-64 shadow-brand-lg">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="text-sm font-semibold text-white">Pixel Studio Co.</div>
          <div className="text-xs text-slate-400 mt-0.5">pixelstudio.co.uk</div>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-semibold border border-emerald-500/30">
          1.87
        </span>
      </div>
      <div className="flex items-center gap-2 mb-3">
        <div className="h-1.5 flex-1 rounded-full bg-white/10">
          <div className="h-full w-[87%] rounded-full bg-gradient-to-r from-brand-500 to-emerald-500" />
        </div>
        <span className="text-xs text-slate-400">87%</span>
      </div>
      <div className="flex gap-1.5 flex-wrap">
        {['has_website', 'high_reviews', '+3'].map((s) => (
          <span key={s} className="px-1.5 py-0.5 rounded-md bg-white/10 text-xs text-slate-300">
            {s}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Mesh background */}
      <div className="absolute inset-0 mesh-bg" />

      {/* Floating orbs */}
      <motion.div
        animate={{ y: [-20, 20, -20], x: [-10, 10, -10] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-24 right-[10%] w-72 h-72 rounded-full bg-brand-600/20 blur-3xl pointer-events-none"
      />
      <motion.div
        animate={{ y: [20, -20, 20], x: [10, -10, 10] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
        className="absolute bottom-32 left-[5%] w-96 h-96 rounded-full bg-accent-600/15 blur-3xl pointer-events-none"
      />
      <motion.div
        animate={{ y: [-15, 15, -15] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
        className="absolute top-1/2 left-[40%] w-64 h-64 rounded-full bg-brand-400/10 blur-3xl pointer-events-none"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 grid lg:grid-cols-2 gap-16 items-center">
        {/* Left content */}
        <div>
          {/* Pill badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-100 dark:bg-brand-900/40 border border-brand-200 dark:border-brand-800 mb-6"
          >
            <Zap size={12} className="text-brand-600 dark:text-brand-400" />
            <span className="text-xs font-semibold text-brand-700 dark:text-brand-300">
              AI-Powered Lead Discovery
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-surface-text dark:text-dark-text leading-[1.1] mb-6"
          >
            Discover Your
            <br />
            <span className="gradient-text">Next Best</span>
            <br />
            Customer
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-lg text-surface-text2 dark:text-dark-text2 mb-8 leading-relaxed max-w-xl"
          >
            Reagal AI automatically discovers, qualifies, and scores sales leads
            using AI — so your team can focus on closing, not searching.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-wrap gap-4 mb-12"
          >
            <Link to="/app/dashboard">
              <Button size="lg" rightIcon={<ArrowRight size={18} />}>
                Start Discovering
              </Button>
            </Link>
            <Button
              size="lg"
              variant="outline"
              leftIcon={<Play size={16} />}
            >
              View Demo
            </Button>
          </motion.div>

          {/* Stats bar */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-wrap gap-4"
          >
            {floatingStats.map((stat, i) => (
              <div
                key={i}
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-surface dark:bg-dark-surface border border-surface-border dark:border-dark-border"
              >
                {stat.icon}
                <span className="text-sm font-medium text-surface-text dark:text-dark-text">
                  {stat.text}
                </span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right – floating preview */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 32 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="hidden lg:flex items-center justify-center relative"
        >
          {/* Background glow */}
          <div className="absolute inset-0 bg-brand-600/10 rounded-3xl blur-2xl" />

          {/* Main card */}
          <motion.div
            animate={{ y: [-8, 8, -8] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="relative"
          >
            <div className="glass rounded-3xl p-6 w-80 shadow-brand-lg">
              {/* Header */}
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-600 to-accent-600 flex items-center justify-center">
                  <Zap size={13} className="text-white" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">Reagal AI</div>
                  <div className="text-xs text-slate-400">Pipeline running…</div>
                </div>
                <div className="ml-auto w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>

              {/* Progress */}
              <div className="mb-4">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-slate-400">Discovering leads</span>
                  <span className="text-brand-400">34 / 50</span>
                </div>
                <div className="h-2 rounded-full bg-white/10">
                  <motion.div
                    initial={{ width: '0%' }}
                    animate={{ width: '68%' }}
                    transition={{ duration: 2, delay: 0.8 }}
                    className="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-500"
                  />
                </div>
              </div>

              {/* Lead cards */}
              <div className="space-y-2">
                {[
                  { name: 'Pixel Studio', score: 1.87, status: 'high' },
                  { name: 'Bright Digital', score: 1.42, status: 'medium' },
                  { name: 'Web Craft Ltd', score: 0.93, status: 'low' },
                ].map((lead, i) => (
                  <motion.div
                    key={lead.name}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1 + i * 0.2 }}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/10"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-brand-700 to-accent-700 flex items-center justify-center text-white text-xs font-bold">
                        {lead.name[0]}
                      </div>
                      <span className="text-xs text-slate-200 font-medium">{lead.name}</span>
                    </div>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      lead.status === 'high'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : lead.status === 'medium'
                          ? 'bg-blue-500/20 text-blue-400'
                          : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      {lead.score}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Floating mini card */}
          <motion.div
            animate={{ y: [8, -8, 8] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            className="absolute -bottom-8 -left-8"
          >
            <LeadMockCard />
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
