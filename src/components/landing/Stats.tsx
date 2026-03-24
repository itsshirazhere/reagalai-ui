import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { Users, Target, Zap, Download } from 'lucide-react'

interface StatItem {
  icon: React.ReactNode
  value: number
  suffix: string
  label: string
  color: string
}

const stats: StatItem[] = [
  {
    icon: <Users size={24} />,
    value: 10000,
    suffix: '+',
    label: 'Leads Discovered',
    color: 'text-brand-500',
  },
  {
    icon: <Target size={24} />,
    value: 95,
    suffix: '%',
    label: 'Accuracy Rate',
    color: 'text-emerald-500',
  },
  {
    icon: <Zap size={24} />,
    value: 3,
    suffix: 'x',
    label: 'Faster than Manual',
    color: 'text-amber-500',
  },
  {
    icon: <Download size={24} />,
    value: 1,
    suffix: '-click',
    label: 'CSV Export',
    color: 'text-blue-500',
  },
]

function useCounter(target: number, duration = 1500, trigger: boolean) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!trigger) return
    let startTime: number | null = null
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      setCount(Math.round(progress * target))
      if (progress < 1) requestAnimationFrame(animate)
    }
    requestAnimationFrame(animate)
  }, [trigger, target, duration])

  return count
}

function StatCard({ icon, value, suffix, label, color, trigger }: StatItem & { trigger: boolean }) {
  const count = useCounter(value, 1500, trigger)

  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="flex flex-col items-center p-6 rounded-2xl bg-surface dark:bg-dark-surface border border-surface-border dark:border-dark-border"
    >
      <div className={`mb-3 ${color}`}>{icon}</div>
      <div className="text-4xl font-extrabold text-surface-text dark:text-dark-text mb-1">
        {count.toLocaleString()}
        <span className={`${color}`}>{suffix}</span>
      </div>
      <div className="text-sm text-surface-text2 dark:text-dark-text2 font-medium">{label}</div>
    </motion.div>
  )
}

export default function Stats() {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section id="stats" ref={ref} className="py-24 bg-surface-bg dark:bg-dark-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl font-extrabold text-surface-text dark:text-dark-text mb-4">
            Trusted by Sales Teams
          </h2>
          <p className="text-lg text-surface-text2 dark:text-dark-text2">
            Real numbers from real discovery pipelines.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((s) => (
            <StatCard key={s.label} {...s} trigger={isInView} />
          ))}
        </div>
      </div>
    </section>
  )
}
