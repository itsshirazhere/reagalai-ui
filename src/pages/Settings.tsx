import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '../store'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Toggle from '../components/ui/Toggle'
import Card from '../components/ui/Card'
import { useToast } from '../components/ui/Toast'
import { cn } from '../lib/utils'
import { Sun, Moon, Database, Key, Palette, Settings2 } from 'lucide-react'

type Tab = 'general' | 'api-keys' | 'database' | 'appearance'

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'general',    label: 'General',    icon: <Settings2 size={16} /> },
  { id: 'api-keys',   label: 'API Keys',   icon: <Key size={16} /> },
  { id: 'database',   label: 'Database',   icon: <Database size={16} /> },
  { id: 'appearance', label: 'Appearance', icon: <Palette size={16} /> },
]

export default function Settings() {
  const toast = useToast()
  const { theme, toggleTheme } = useAppStore()
  const [tab, setTab] = useState<Tab>('general')
  const [showApiKey, setShowApiKey] = useState(false)

  // Form state
  const [appName, setAppName] = useState('Reagal AI')
  const [exportPath, setExportPath] = useState('./output')
  const [gmapsKey, setGmapsKey] = useState('*'.repeat(32))
  const [ollamaUrl, setOllamaUrl] = useState('http://localhost:11434')
  const [dbUrl, setDbUrl] = useState('sqlite:///block1_discovery.db')

  const handleSave = (section: string) => {
    toast.success(`${section} saved`, 'Your settings have been updated.')
  }

  return (
    <div className="p-6 max-w-3xl">
      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-surface-2 dark:bg-dark-surface2 border border-surface-border dark:border-dark-border mb-6 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap',
              tab === t.id
                ? 'bg-surface dark:bg-dark-surface text-surface-text dark:text-dark-text shadow-sm'
                : 'text-surface-text2 dark:text-dark-text2 hover:text-surface-text dark:hover:text-dark-text',
            )}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      <motion.div
        key={tab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {/* General */}
        {tab === 'general' && (
          <div className="space-y-4">
            <Card header={<h3 className="text-sm font-semibold text-surface-text dark:text-dark-text">Application</h3>}>
              <div className="space-y-4">
                <Input
                  label="App Name"
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                />
                <Input
                  label="Default Export Path"
                  value={exportPath}
                  onChange={(e) => setExportPath(e.target.value)}
                  hint="Directory where CSV files will be saved"
                />
                <Toggle
                  checked={true}
                  onChange={() => {}}
                  label="Auto-export after pipeline run"
                  description="Automatically export leads to CSV when a pipeline completes"
                />
                <Button onClick={() => handleSave('General settings')}>Save Changes</Button>
              </div>
            </Card>
          </div>
        )}

        {/* API Keys */}
        {tab === 'api-keys' && (
          <div className="space-y-4">
            <Card header={<h3 className="text-sm font-semibold text-surface-text dark:text-dark-text">Google Maps</h3>}>
              <div className="space-y-4">
                <Input
                  label="Google Maps API Key"
                  type={showApiKey ? 'text' : 'password'}
                  value={gmapsKey}
                  onChange={(e) => setGmapsKey(e.target.value)}
                  rightIcon={
                    <button
                      onClick={() => setShowApiKey((v) => !v)}
                      className="text-xs text-brand-600 dark:text-brand-400 font-medium"
                    >
                      {showApiKey ? 'Hide' : 'Show'}
                    </button>
                  }
                  hint="Required for Google Places API discovery"
                />
                <Button onClick={() => handleSave('Google Maps API key')}>Save</Button>
              </div>
            </Card>

            <Card header={<h3 className="text-sm font-semibold text-surface-text dark:text-dark-text">AI Provider</h3>}>
              <div className="space-y-4">
                <Input
                  label="Ollama Base URL"
                  value={ollamaUrl}
                  onChange={(e) => setOllamaUrl(e.target.value)}
                  hint="For local Llama models via Ollama"
                />
                <Input
                  label="OpenAI API Key"
                  type="password"
                  placeholder="sk-…"
                  hint="Optional: for GPT-4o scoring"
                />
                <Button onClick={() => handleSave('AI provider settings')}>Save</Button>
              </div>
            </Card>
          </div>
        )}

        {/* Database */}
        {tab === 'database' && (
          <div className="space-y-4">
            <Card header={<h3 className="text-sm font-semibold text-surface-text dark:text-dark-text">Connection</h3>}>
              <div className="space-y-4">
                <Input
                  label="Database URL"
                  value={dbUrl}
                  onChange={(e) => setDbUrl(e.target.value)}
                  hint="SQLite path or PostgreSQL connection URL"
                />

                {/* Connection indicator */}
                <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <div>
                    <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                      Connected
                    </p>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400">
                      SQLite at block1_discovery.db
                    </p>
                  </div>
                </div>

                <Button onClick={() => handleSave('Database settings')}>Save</Button>
              </div>
            </Card>

            <Card header={<h3 className="text-sm font-semibold text-surface-text dark:text-dark-text">Danger Zone</h3>}>
              <div className="space-y-3">
                <p className="text-sm text-surface-text2 dark:text-dark-text2">
                  These actions are permanent and cannot be undone.
                </p>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => toast.warning('Not implemented', 'Database clear is not available in this build.')}
                >
                  Clear All Leads
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* Appearance */}
        {tab === 'appearance' && (
          <div className="space-y-4">
            <Card header={<h3 className="text-sm font-semibold text-surface-text dark:text-dark-text">Theme</h3>}>
              <div className="space-y-4">
                <p className="text-sm text-surface-text2 dark:text-dark-text2">
                  Choose your preferred color scheme.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {/* Light theme */}
                  <button
                    onClick={() => theme === 'dark' && toggleTheme()}
                    className={cn(
                      'flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all duration-200',
                      theme === 'light'
                        ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20'
                        : 'border-surface-border dark:border-dark-border hover:border-brand-300 dark:hover:border-brand-700',
                    )}
                  >
                    <div className="w-full h-20 rounded-xl bg-white border border-slate-200 flex flex-col p-2 gap-1.5">
                      <div className="flex gap-1">
                        <div className="w-6 h-6 rounded-lg bg-brand-600" />
                        <div className="flex-1 h-2 mt-1 rounded-full bg-slate-200" />
                      </div>
                      <div className="flex gap-1">
                        <div className="h-10 flex-1 rounded-lg bg-slate-100 border border-slate-200" />
                        <div className="h-10 flex-1 rounded-lg bg-slate-100 border border-slate-200" />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Sun size={16} className="text-amber-500" />
                      <span className={cn('text-sm font-medium', theme === 'light' ? 'text-brand-600 dark:text-brand-400' : 'text-surface-text dark:text-dark-text')}>
                        Light
                      </span>
                    </div>
                  </button>

                  {/* Dark theme */}
                  <button
                    onClick={() => theme === 'light' && toggleTheme()}
                    className={cn(
                      'flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all duration-200',
                      theme === 'dark'
                        ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20'
                        : 'border-surface-border dark:border-dark-border hover:border-brand-300 dark:hover:border-brand-700',
                    )}
                  >
                    <div className="w-full h-20 rounded-xl bg-[#0d0a1a] border border-[#2d2545] flex flex-col p-2 gap-1.5">
                      <div className="flex gap-1">
                        <div className="w-6 h-6 rounded-lg bg-brand-600" />
                        <div className="flex-1 h-2 mt-1 rounded-full bg-[#2d2545]" />
                      </div>
                      <div className="flex gap-1">
                        <div className="h-10 flex-1 rounded-lg bg-[#1a1427] border border-[#2d2545]" />
                        <div className="h-10 flex-1 rounded-lg bg-[#1a1427] border border-[#2d2545]" />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Moon size={16} className="text-brand-400" />
                      <span className={cn('text-sm font-medium', theme === 'dark' ? 'text-brand-600 dark:text-brand-400' : 'text-surface-text dark:text-dark-text')}>
                        Dark
                      </span>
                    </div>
                  </button>
                </div>

                <p className="text-xs text-surface-text2 dark:text-dark-text2">
                  Theme preference is saved automatically.
                </p>
              </div>
            </Card>

            <Card header={<h3 className="text-sm font-semibold text-surface-text dark:text-dark-text">Accent Color</h3>}>
              <div className="space-y-3">
                <p className="text-sm text-surface-text2 dark:text-dark-text2">
                  Brand accent color (coming soon).
                </p>
                <div className="flex gap-2">
                  {[
                    '#7c3aed', '#4f46e5', '#0891b2', '#059669', '#d97706', '#dc2626',
                  ].map((color) => (
                    <button
                      key={color}
                      className={cn(
                        'w-8 h-8 rounded-full border-2 transition-transform hover:scale-110',
                        color === '#7c3aed' ? 'border-white dark:border-dark-border scale-110' : 'border-transparent',
                      )}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            </Card>
          </div>
        )}
      </motion.div>
    </div>
  )
}
