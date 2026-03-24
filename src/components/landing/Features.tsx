import { motion } from 'framer-motion'
import {
  Brain,
  Filter,
  Search,
  Activity,
  Download,
  Code2,
} from 'lucide-react'

const features = [
  {
    icon: <Brain size={24} />,
    title: 'AI-Powered Scoring',
    description:
      'Every lead is scored by LLM intelligence. Get instant fit reasoning and confidence signals.',
    color: 'from-brand-500 to-brand-700',
    glow: 'rgba(124,58,237,0.4)',
  },
  {
    icon: <Filter size={24} />,
    title: 'Rule-Based Filtering',
    description:
      'Define custom filter rules with operators: exists, gte, not_contains_any, and more.',
    color: 'from-indigo-500 to-indigo-700',
    glow: 'rgba(99,102,241,0.4)',
  },
  {
    icon: <Search size={24} />,
    title: 'Multi-Source Discovery',
    description:
      'Connect Google Maps, LinkedIn, and custom scrapers. One pipeline, many sources.',
    color: 'from-blue-500 to-blue-700',
    glow: 'rgba(59,130,246,0.4)',
  },
  {
    icon: <Activity size={24} />,
    title: 'Real-time Pipeline',
    description:
      'Watch your pipeline run live via WebSocket. See logs, progress, and discovered leads instantly.',
    color: 'from-violet-500 to-violet-700',
    glow: 'rgba(139,92,246,0.4)',
  },
  {
    icon: <Download size={24} />,
    title: 'One-click Export',
    description:
      'Download scored leads as CSV instantly. Ready for your CRM or outreach tool.',
    color: 'from-emerald-500 to-emerald-700',
    glow: 'rgba(16,185,129,0.4)',
  },
  {
    icon: <Code2 size={24} />,
    title: 'Full API Access',
    description:
      'All functionality exposed via a typed REST API. Integrate with anything.',
    color: 'from-amber-500 to-amber-700',
    glow: 'rgba(245,158,11,0.4)',
  },
]

export default function Features() {
  return (
    <section id="features" className="py-24 bg-surface-bg dark:bg-dark-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-600 dark:text-brand-400 mb-3">
            Features
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-surface-text dark:text-dark-text mb-4">
            Everything You Need to{' '}
            <span className="gradient-text">Find More Customers</span>
          </h2>
          <p className="text-lg text-surface-text2 dark:text-dark-text2 max-w-2xl mx-auto">
            From discovery to export, Reagal AI handles the entire lead generation
            workflow automatically.
          </p>
        </motion.div>

        {/* Feature grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.4 }}
              whileHover={{ y: -4 }}
              className="group relative p-6 rounded-2xl bg-surface dark:bg-dark-surface border border-surface-border dark:border-dark-border hover:border-brand-300 dark:hover:border-brand-700 transition-all duration-300 hover:shadow-brand cursor-default"
            >
              {/* Icon */}
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center text-white mb-4 shadow-lg group-hover:shadow-xl transition-shadow duration-300`}
                style={{
                  boxShadow: `0 4px 20px ${feature.glow}`,
                }}
              >
                {feature.icon}
              </div>

              <h3 className="text-base font-semibold text-surface-text dark:text-dark-text mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-surface-text2 dark:text-dark-text2 leading-relaxed">
                {feature.description}
              </p>

              {/* Hover glow */}
              <div
                className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                style={{
                  background: `radial-gradient(circle at 50% 0%, ${feature.glow}15, transparent 70%)`,
                }}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
