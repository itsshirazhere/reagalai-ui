import { motion } from 'framer-motion'
import { Settings2, Cpu, FileDown, ArrowRight } from 'lucide-react'

const steps = [
  {
    step: '01',
    icon: <Settings2 size={28} />,
    title: 'Configure Your Target',
    description:
      'Set your search query, location, radius, and filtering rules. Define what a perfect lead looks like for your business.',
    color: 'from-brand-600 to-accent-600',
    details: ['Category & location', 'Custom filter rules', 'AI scoring prompt'],
  },
  {
    step: '02',
    icon: <Cpu size={28} />,
    title: 'AI Discovers & Scores',
    description:
      'The pipeline runs automatically — collecting companies, filtering by your rules, and scoring each lead with AI reasoning.',
    color: 'from-violet-500 to-purple-600',
    details: ['Google Maps extraction', 'Rule-based filtering', 'LLM fit scoring'],
  },
  {
    step: '03',
    icon: <FileDown size={28} />,
    title: 'Export & Outreach',
    description:
      'Download your scored leads as CSV, track their status, and start your outreach. From discovery to pipeline in minutes.',
    color: 'from-emerald-500 to-teal-600',
    details: ['One-click CSV export', 'Status tracking', 'CRM-ready format'],
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 bg-surface-2 dark:bg-dark-surface2">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-600 dark:text-brand-400 mb-3">
            How it Works
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-surface-text dark:text-dark-text mb-4">
            From Zero to{' '}
            <span className="gradient-text">Qualified Leads</span> in Minutes
          </h2>
          <p className="text-lg text-surface-text2 dark:text-dark-text2 max-w-xl mx-auto">
            Three simple steps to transform how you find and qualify new customers.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="grid md:grid-cols-3 gap-8 relative">
          {/* Connecting line */}
          <div className="hidden md:block absolute top-10 left-[calc(16.67%+24px)] right-[calc(16.67%+24px)] h-0.5 bg-gradient-to-r from-brand-300 to-emerald-300 dark:from-brand-700 dark:to-emerald-700" />

          {steps.map((step, i) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, duration: 0.5 }}
              className="relative flex flex-col items-center text-center"
            >
              {/* Step number + icon */}
              <div className="relative mb-6">
                <div
                  className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center text-white shadow-brand-lg`}
                >
                  {step.icon}
                </div>
                <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-surface dark:bg-dark-surface border-2 border-brand-300 dark:border-brand-700 flex items-center justify-center text-xs font-bold text-brand-600 dark:text-brand-400">
                  {step.step}
                </div>
              </div>

              {/* Arrow connector for md+ */}
              {i < steps.length - 1 && (
                <ArrowRight
                  size={16}
                  className="hidden md:block absolute top-10 -right-4 text-brand-400 dark:text-brand-600"
                />
              )}

              <h3 className="text-lg font-semibold text-surface-text dark:text-dark-text mb-2">
                {step.title}
              </h3>
              <p className="text-sm text-surface-text2 dark:text-dark-text2 mb-4 leading-relaxed">
                {step.description}
              </p>

              {/* Detail chips */}
              <div className="flex flex-wrap gap-2 justify-center">
                {step.details.map((d) => (
                  <span
                    key={d}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium bg-surface dark:bg-dark-surface border border-surface-border dark:border-dark-border text-surface-text2 dark:text-dark-text2"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
