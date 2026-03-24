import { useState, useCallback, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Briefcase,
  Target,
  Search,
  User,
  Zap,
  Plus,
  X,
  Play,
  AlertCircle,
} from 'lucide-react'
import {
  getProjectProfile,
  updateProjectProfile,
  runPipeline,
  type ProjectProfile,
} from '../../lib/api'
import { useToast } from '../ui/Toast'
import { cn } from '../../lib/utils'
import Button from '../ui/Button'

interface ProfilePanelProps {
  projectId: string
}

// ─── Tag List Component ────────────────────────────────────────────────────────

function TagList({
  tags,
  onChange,
  color = 'default',
  placeholder = 'Add item…',
}: {
  tags: string[]
  onChange: (next: string[]) => void
  color?: 'default' | 'green' | 'red'
  placeholder?: string
}) {
  const [adding, setAdding] = useState(false)
  const [inputVal, setInputVal] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const chipClass = {
    default: 'bg-surface-2 dark:bg-dark-surface2 text-surface-text dark:text-dark-text border border-surface-border dark:border-dark-border',
    green: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800',
    red: 'bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800',
  }[color]

  const addTag = useCallback(() => {
    const val = inputVal.trim()
    if (val && !tags.includes(val)) {
      onChange([...tags, val])
    }
    setInputVal('')
    setAdding(false)
  }, [inputVal, tags, onChange])

  const removeTag = useCallback(
    (tag: string) => onChange(tags.filter((t) => t !== tag)),
    [tags, onChange],
  )

  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <span
          key={tag}
          className={cn('inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium', chipClass)}
        >
          {tag}
          <button
            type="button"
            onClick={() => removeTag(tag)}
            className="opacity-60 hover:opacity-100 transition-opacity ml-0.5"
          >
            <X size={10} />
          </button>
        </span>
      ))}

      {adding ? (
        <input
          ref={inputRef}
          autoFocus
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); addTag() }
            if (e.key === 'Escape') { setAdding(false); setInputVal('') }
          }}
          onBlur={addTag}
          placeholder={placeholder}
          className={cn(
            'px-2.5 py-1 rounded-lg text-xs border',
            'bg-surface dark:bg-dark-surface text-surface-text dark:text-dark-text',
            'border-brand-400 dark:border-brand-600',
            'focus:outline-none focus:ring-1 focus:ring-brand-500',
            'w-32',
          )}
        />
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className={cn(
            'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs border border-dashed',
            'border-surface-border dark:border-dark-border text-surface-text2 dark:text-dark-text2',
            'hover:border-brand-400 dark:hover:border-brand-600 hover:text-brand-600 dark:hover:text-brand-400',
            'transition-colors',
          )}
        >
          <Plus size={10} />
          Add
        </button>
      )}
    </div>
  )
}

// ─── Field helpers ─────────────────────────────────────────────────────────────

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold text-surface-text2 dark:text-dark-text2 uppercase tracking-wide mb-1.5">
      {children}
    </p>
  )
}

function EmptyFieldHint() {
  return (
    <p className="text-xs text-surface-text2/50 dark:text-dark-text2/50 italic">
      Chat with Reagal AI to fill this in
    </p>
  )
}

function EditableInput({
  value,
  onChange,
  onBlur,
  placeholder,
  multiline = false,
}: {
  value: string
  onChange: (v: string) => void
  onBlur: () => void
  placeholder?: string
  multiline?: boolean
}) {
  const baseClass = cn(
    'w-full rounded-xl border bg-surface dark:bg-dark-surface',
    'text-surface-text dark:text-dark-text',
    'placeholder:text-surface-text2/50 dark:placeholder:text-dark-text2/50',
    'border-surface-border dark:border-dark-border',
    'px-3 py-2 text-sm transition-all duration-200',
    'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent',
  )

  if (multiline) {
    return (
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder={placeholder}
        rows={3}
        className={cn(baseClass, 'resize-none')}
      />
    )
  }

  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      placeholder={placeholder}
      className={baseClass}
    />
  )
}

// ─── Section component ─────────────────────────────────────────────────────────

function Section({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-brand-500 dark:text-brand-400">{icon}</span>
        <h3 className="text-sm font-semibold text-surface-text dark:text-dark-text">{title}</h3>
      </div>
      <div className="pl-6 space-y-3">{children}</div>
    </div>
  )
}

// ─── Main ProfilePanel ─────────────────────────────────────────────────────────

export default function ProfilePanel({ projectId }: ProfilePanelProps) {
  const toast = useToast()
  const queryClient = useQueryClient()

  const { data: profile, isLoading } = useQuery({
    queryKey: ['project-profile', projectId],
    queryFn: () => getProjectProfile(projectId),
    staleTime: 10_000,
  })

  // Local draft state — synced from server on load
  const [draft, setDraft] = useState<Partial<ProjectProfile>>({})

  // Merge server state with local draft
  const merged: Partial<ProjectProfile> = { ...profile, ...draft }

  const patchMutation = useMutation({
    mutationFn: (data: Partial<ProjectProfile>) =>
      updateProjectProfile(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-profile', projectId] })
      setDraft({})
    },
    onError: () => toast.error('Failed to save profile'),
  })

  const runMutation = useMutation({
    mutationFn: () =>
      runPipeline({ config_dir: 'config', project_id: projectId }),
    onSuccess: () => {
      toast.success('Discovery started', 'Your pipeline is running. Leads will appear shortly.')
      queryClient.invalidateQueries({ queryKey: ['project-stats', projectId] })
      queryClient.invalidateQueries({ queryKey: ['leads'] })
    },
    onError: () => toast.error('Failed to start discovery'),
  })

  const handleFieldChange = useCallback(
    (field: keyof ProjectProfile, value: ProjectProfile[keyof ProjectProfile]) => {
      setDraft((d) => ({ ...d, [field]: value }))
    },
    [],
  )

  const handleBlur = useCallback(
    (field: keyof ProjectProfile) => {
      if (field in draft) {
        patchMutation.mutate({ [field]: draft[field] } as Partial<ProjectProfile>)
      }
    },
    [draft, patchMutation],
  )

  const handleTagChange = useCallback(
    (field: keyof ProjectProfile, tags: string[]) => {
      patchMutation.mutate({ [field]: tags } as Partial<ProjectProfile>)
    },
    [patchMutation],
  )

  const canRun =
    (merged.search_keywords?.length ?? 0) > 0 &&
    (merged.target_locations?.length ?? 0) > 0

  const lastUpdated = profile?.updated_at
    ? (() => {
        const diff = Date.now() - new Date(profile.updated_at).getTime()
        const mins = Math.floor(diff / 60_000)
        if (mins < 1) return 'just now'
        if (mins < 60) return `${mins}m ago`
        const hrs = Math.floor(mins / 60)
        if (hrs < 24) return `${hrs}h ago`
        return `${Math.floor(hrs / 24)}d ago`
      })()
    : null

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-sm text-surface-text2 dark:text-dark-text2">Loading profile…</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-surface-border dark:border-dark-border flex-shrink-0">
        <div>
          <h2 className="text-sm font-bold text-surface-text dark:text-dark-text">ICP Profile</h2>
          {lastUpdated && (
            <p className="text-[10px] text-surface-text2 dark:text-dark-text2">
              Last updated {lastUpdated}
            </p>
          )}
        </div>
        {patchMutation.isPending && (
          <span className="text-[10px] text-surface-text2 dark:text-dark-text2 animate-pulse">
            Saving…
          </span>
        )}
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6 min-h-0">

        {/* Service */}
        <Section icon={<Briefcase size={15} />} title="Service">
          <div>
            <FieldLabel>Service Name</FieldLabel>
            {!merged.service_name && !draft.service_name ? (
              <EmptyFieldHint />
            ) : (
              <EditableInput
                value={(draft.service_name ?? merged.service_name) || ''}
                onChange={(v) => handleFieldChange('service_name', v)}
                onBlur={() => handleBlur('service_name')}
                placeholder="e.g. Web Design"
              />
            )}
          </div>
          <div>
            <FieldLabel>Description</FieldLabel>
            {!merged.service_description && !draft.service_description ? (
              <EmptyFieldHint />
            ) : (
              <EditableInput
                value={(draft.service_description ?? merged.service_description) || ''}
                onChange={(v) => handleFieldChange('service_description', v)}
                onBlur={() => handleBlur('service_description')}
                placeholder="What you do and how you help…"
                multiline
              />
            )}
          </div>
          <div>
            <FieldLabel>Price Range</FieldLabel>
            {!merged.price_range && !draft.price_range ? (
              <EmptyFieldHint />
            ) : (
              <EditableInput
                value={(draft.price_range ?? merged.price_range) || ''}
                onChange={(v) => handleFieldChange('price_range', v)}
                onBlur={() => handleBlur('price_range')}
                placeholder="e.g. £500–£2000/project"
              />
            )}
          </div>
        </Section>

        {/* Target Market */}
        <Section icon={<Target size={15} />} title="Target Market">
          <div>
            <FieldLabel>Industries</FieldLabel>
            {(merged.target_industries?.length ?? 0) === 0 ? (
              <EmptyFieldHint />
            ) : null}
            <TagList
              tags={merged.target_industries ?? []}
              onChange={(tags) => handleTagChange('target_industries', tags)}
              placeholder="e.g. restaurants"
            />
          </div>
          <div>
            <FieldLabel>Locations</FieldLabel>
            {(merged.target_locations?.length ?? 0) === 0 ? (
              <EmptyFieldHint />
            ) : null}
            <TagList
              tags={merged.target_locations ?? []}
              onChange={(tags) => handleTagChange('target_locations', tags)}
              placeholder="e.g. Manchester, UK"
            />
          </div>
          <div>
            <FieldLabel>Company Size</FieldLabel>
            {!merged.target_company_size && !draft.target_company_size ? (
              <EmptyFieldHint />
            ) : (
              <EditableInput
                value={(draft.target_company_size ?? merged.target_company_size) || ''}
                onChange={(v) => handleFieldChange('target_company_size', v)}
                onBlur={() => handleBlur('target_company_size')}
                placeholder="e.g. small local businesses"
              />
            )}
          </div>
          <div>
            <FieldLabel>Ideal Contact Role</FieldLabel>
            {!merged.ideal_contact_role && !draft.ideal_contact_role ? (
              <EmptyFieldHint />
            ) : (
              <EditableInput
                value={(draft.ideal_contact_role ?? merged.ideal_contact_role) || ''}
                onChange={(v) => handleFieldChange('ideal_contact_role', v)}
                onBlur={() => handleBlur('ideal_contact_role')}
                placeholder="e.g. Owner, Marketing Director"
              />
            )}
          </div>
        </Section>

        {/* Search Config */}
        <Section icon={<Search size={15} />} title="Search Config">
          <div>
            <FieldLabel>Search Keywords</FieldLabel>
            <p className="text-[10px] text-surface-text2 dark:text-dark-text2 mb-2">
              Fed directly into Google Maps discovery
            </p>
            {(merged.search_keywords?.length ?? 0) === 0 ? (
              <EmptyFieldHint />
            ) : null}
            <TagList
              tags={merged.search_keywords ?? []}
              onChange={(tags) => handleTagChange('search_keywords', tags)}
              placeholder="e.g. restaurants near me"
            />
          </div>
          <div>
            <FieldLabel>Exclude Keywords</FieldLabel>
            {(merged.exclude_keywords?.length ?? 0) === 0 ? (
              <EmptyFieldHint />
            ) : null}
            <TagList
              tags={merged.exclude_keywords ?? []}
              onChange={(tags) => handleTagChange('exclude_keywords', tags)}
              color="red"
              placeholder="e.g. McDonald's"
            />
          </div>
        </Section>

        {/* Ideal Client */}
        <Section icon={<User size={15} />} title="Ideal Client">
          {!merged.ideal_client_description && !draft.ideal_client_description ? (
            <EmptyFieldHint />
          ) : (
            <EditableInput
              value={(draft.ideal_client_description ?? merged.ideal_client_description) || ''}
              onChange={(v) => handleFieldChange('ideal_client_description', v)}
              onBlur={() => handleBlur('ideal_client_description')}
              placeholder="Describe your perfect client in a paragraph…"
              multiline
            />
          )}
        </Section>

        {/* Signals */}
        <Section icon={<Zap size={15} />} title="Signals">
          <div>
            <FieldLabel>Pain Points</FieldLabel>
            {(merged.pain_points?.length ?? 0) === 0 ? (
              <EmptyFieldHint />
            ) : null}
            <TagList
              tags={merged.pain_points ?? []}
              onChange={(tags) => handleTagChange('pain_points', tags)}
              placeholder="e.g. no online presence"
            />
          </div>
          <div>
            <FieldLabel>Positive Signals</FieldLabel>
            {(merged.positive_signals?.length ?? 0) === 0 ? (
              <EmptyFieldHint />
            ) : null}
            <TagList
              tags={merged.positive_signals ?? []}
              onChange={(tags) => handleTagChange('positive_signals', tags)}
              color="green"
              placeholder="e.g. low Google rating"
            />
          </div>
          <div>
            <FieldLabel>Negative Signals</FieldLabel>
            {(merged.negative_signals?.length ?? 0) === 0 ? (
              <EmptyFieldHint />
            ) : null}
            <TagList
              tags={merged.negative_signals ?? []}
              onChange={(tags) => handleTagChange('negative_signals', tags)}
              color="red"
              placeholder="e.g. in-house design team"
            />
          </div>
        </Section>

      </div>

      {/* Run Discovery button */}
      <div className="flex-shrink-0 p-4 border-t border-surface-border dark:border-dark-border">
        <AnimatePresence>
          {!canRun && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-start gap-2 mb-3 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800"
            >
              <AlertCircle size={14} className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
                Add at least one <strong>Search Keyword</strong> and one <strong>Target Location</strong> to run discovery.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
        <Button
          variant="primary"
          size="md"
          className="w-full"
          leftIcon={<Play size={14} />}
          loading={runMutation.isPending}
          disabled={!canRun}
          onClick={() => runMutation.mutate()}
        >
          Run Discovery
        </Button>
      </div>
    </div>
  )
}
