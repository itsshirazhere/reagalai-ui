import { useState } from 'react'
import { motion } from 'framer-motion'
import { Trash2, ArrowRight, Users, Calendar } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { getProjectStats, type Project } from '../../lib/api'
import { formatDate } from '../../lib/utils'
import { cn } from '../../lib/utils'
import Button from '../ui/Button'
import Modal from '../ui/Modal'

interface ProjectCardProps {
  project: Project
  isActive: boolean
  onOpen: (id: string) => void
  onDelete: (id: string) => void
}

export default function ProjectCard({
  project,
  isActive,
  onOpen,
  onDelete,
}: ProjectCardProps) {
  const [confirmDelete, setConfirmDelete] = useState(false)

  const { data: stats } = useQuery({
    queryKey: ['project-stats', project.id],
    queryFn: () => getProjectStats(project.id),
    staleTime: 30_000,
  })

  const leadCount = stats?.total_leads ?? 0

  return (
    <>
      <motion.div
        whileHover={{ y: -2, boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        className={cn(
          'relative flex flex-col p-5 rounded-2xl border transition-all duration-200 cursor-pointer group',
          'bg-surface dark:bg-dark-surface',
          isActive
            ? 'border-brand-500 dark:border-brand-400 shadow-brand'
            : 'border-surface-border dark:border-dark-border hover:border-brand-300 dark:hover:border-brand-700',
        )}
        onClick={() => onOpen(project.id)}
      >
        {/* Active indicator */}
        {isActive && (
          <div className="absolute top-3 right-3">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300">
              Active
            </span>
          </div>
        )}

        {/* Project name */}
        <h3 className="text-base font-bold text-surface-text dark:text-dark-text mb-1 pr-16 truncate">
          {project.name}
        </h3>

        {/* Meta */}
        <div className="flex items-center gap-3 mb-4">
          <span className="flex items-center gap-1 text-xs text-surface-text2 dark:text-dark-text2">
            <Calendar size={11} />
            {formatDate(project.created_at)}
          </span>
          <span className="flex items-center gap-1 text-xs text-surface-text2 dark:text-dark-text2">
            <Users size={11} />
            {leadCount > 0 ? `${leadCount} lead${leadCount !== 1 ? 's' : ''}` : 'No leads yet'}
          </span>
        </div>

        {/* Status badge */}
        <div className="mb-4">
          {leadCount > 0 ? (
            <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400">
              {leadCount} leads found
            </span>
          ) : (
            <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-surface-2 dark:bg-dark-surface2 text-surface-text2 dark:text-dark-text2">
              No leads yet
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-surface-border dark:border-dark-border">
          <button
            onClick={(e) => {
              e.stopPropagation()
              setConfirmDelete(true)
            }}
            className="p-1.5 rounded-lg text-surface-text2 dark:text-dark-text2 hover:text-danger-light hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors opacity-0 group-hover:opacity-100"
            title="Delete project"
          >
            <Trash2 size={14} />
          </button>
          <Button
            size="sm"
            variant="primary"
            rightIcon={<ArrowRight size={13} />}
            onClick={(e) => {
              e.stopPropagation()
              onOpen(project.id)
            }}
          >
            Open
          </Button>
        </div>
      </motion.div>

      {/* Delete confirmation modal */}
      <Modal
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete Project"
        size="sm"
      >
        <div className="p-6 space-y-4">
          <p className="text-sm text-surface-text dark:text-dark-text">
            Are you sure you want to delete <strong>{project.name}</strong>? This will permanently
            remove all chat history, profile data, and leads associated with this project.
          </p>
          <div className="flex gap-3 justify-end">
            <Button variant="outline" size="sm" onClick={() => setConfirmDelete(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                setConfirmDelete(false)
                onDelete(project.id)
              }}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
