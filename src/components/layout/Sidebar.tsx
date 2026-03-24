import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MessageSquare,
  Users,
  GitBranch,
  Settings,
  ChevronLeft,
  ChevronRight,
  Zap,
  Plus,
  FolderOpen,
  ChevronDown,
} from 'lucide-react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getProjects, createProject } from '../../lib/api'
import { useAppStore } from '../../store'
import ThemeToggle from '../ui/ThemeToggle'
import Modal from '../ui/Modal'
import Input from '../ui/Input'
import Button from '../ui/Button'
import { useToast } from '../ui/Toast'
import { cn } from '../../lib/utils'

export default function Sidebar() {
  const { sidebarOpen, toggleSidebar, activeProjectId, setActiveProject } = useAppStore()
  const navigate = useNavigate()
  const toast = useToast()
  const queryClient = useQueryClient()

  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState('')
  const [projectsExpanded, setProjectsExpanded] = useState(true)

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: getProjects,
    staleTime: 15_000,
  })

  const createMutation = useMutation({
    mutationFn: (name: string) => createProject(name),
    onSuccess: (project) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      setShowCreate(false)
      setNewName('')
      setActiveProject(project.id)
      navigate('/app/workspace')
      toast.success('Project created')
    },
    onError: () => toast.error('Failed to create project'),
  })

  const handleCreateProject = () => {
    const name = newName.trim()
    if (!name) return
    createMutation.mutate(name)
  }

  const handleSelectProject = (id: string) => {
    setActiveProject(id)
    navigate('/app/workspace')
  }

  return (
    <>
      <motion.aside
        animate={{ width: sidebarOpen ? 240 : 72 }}
        transition={{ type: 'spring', stiffness: 400, damping: 40 }}
        className="relative flex flex-col h-full bg-surface dark:bg-dark-surface border-r border-surface-border dark:border-dark-border flex-shrink-0 overflow-hidden"
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-surface-border dark:border-dark-border">
          <button
            onClick={() => navigate('/')}
            className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-brand-600 to-accent-600 flex-shrink-0 shadow-brand"
          >
            <Zap size={18} className="text-white" />
          </button>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.span
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                className="font-bold text-lg text-surface-text dark:text-dark-text whitespace-nowrap"
              >
                Reagal AI
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Projects section */}
        <nav className="flex-1 p-3 flex flex-col gap-1 overflow-y-auto min-h-0">
          {/* Projects header */}
          <div className="flex items-center justify-between px-2 mb-1">
            <AnimatePresence>
              {sidebarOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-1 flex-1 min-w-0"
                >
                  <button
                    onClick={() => setProjectsExpanded((v) => !v)}
                    className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-surface-text2 dark:text-dark-text2 hover:text-surface-text dark:hover:text-dark-text transition-colors"
                  >
                    <ChevronDown
                      size={10}
                      className={cn(
                        'transition-transform duration-200',
                        !projectsExpanded && '-rotate-90',
                      )}
                    />
                    Projects
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
            <button
              onClick={(e) => { e.stopPropagation(); setShowCreate(true) }}
              title="New project"
              className="p-1 rounded-lg text-surface-text2 dark:text-dark-text2 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-surface-2 dark:hover:bg-dark-surface2 transition-colors flex-shrink-0"
            >
              <Plus size={14} />
            </button>
          </div>

          {/* Project list */}
          <AnimatePresence>
            {sidebarOpen && projectsExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                {projects.length === 0 ? (
                  <button
                    onClick={() => navigate('/app/projects')}
                    className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs text-surface-text2 dark:text-dark-text2 hover:bg-surface-2 dark:hover:bg-dark-surface2 transition-colors border border-dashed border-surface-border dark:border-dark-border mb-1"
                  >
                    <FolderOpen size={13} />
                    <span>No projects yet</span>
                  </button>
                ) : (
                  projects.map((project) => {
                    const isActive = activeProjectId === project.id
                    return (
                      <button
                        key={project.id}
                        onClick={() => handleSelectProject(project.id)}
                        className={cn(
                          'relative w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-left transition-all duration-200 mb-0.5 text-sm',
                          isActive
                            ? 'bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 font-semibold'
                            : 'text-surface-text2 dark:text-dark-text2 hover:bg-surface-2 dark:hover:bg-dark-surface2 hover:text-surface-text dark:hover:text-dark-text',
                        )}
                      >
                        {isActive && (
                          <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-brand-600 dark:bg-brand-400 rounded-r-full" />
                        )}
                        <FolderOpen
                          size={14}
                          className={cn(
                            'flex-shrink-0',
                            isActive ? 'text-brand-600 dark:text-brand-400' : '',
                          )}
                        />
                        <span className="truncate text-xs">{project.name}</span>
                      </button>
                    )
                  })
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Project sub-nav (only when a project is active) */}
          {activeProjectId && (
            <>
              <div className="my-2 border-t border-surface-border dark:border-dark-border" />
              <AnimatePresence>
                {sidebarOpen && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="px-3 text-[10px] font-semibold uppercase tracking-wider text-surface-text2 dark:text-dark-text2 mb-1"
                  >
                    Current Project
                  </motion.p>
                )}
              </AnimatePresence>

              {[
                { to: '/app/workspace', icon: <MessageSquare size={16} />, label: 'Context' },
                { to: '/app/leads',     icon: <Users size={16} />,          label: 'Leads' },
                { to: '/app/pipeline',  icon: <GitBranch size={16} />,      label: 'Pipeline' },
              ].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group',
                      'text-surface-text2 dark:text-dark-text2',
                      isActive
                        ? 'bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 shadow-sm'
                        : 'hover:bg-surface-2 dark:hover:bg-dark-surface2 hover:text-surface-text dark:hover:text-dark-text',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={cn(
                          'flex-shrink-0 transition-all',
                          isActive && 'text-brand-600 dark:text-brand-400',
                        )}
                      >
                        {item.icon}
                      </span>
                      <AnimatePresence>
                        {sidebarOpen && (
                          <motion.span
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -8 }}
                            className={cn(
                              'text-sm font-medium whitespace-nowrap',
                              isActive && 'font-semibold',
                            )}
                          >
                            {item.label}
                          </motion.span>
                        )}
                      </AnimatePresence>
                      {isActive && (
                        <motion.div
                          layoutId="sidebar-indicator"
                          className="absolute right-0 w-0.5 h-6 bg-brand-600 dark:bg-brand-400 rounded-l-full"
                        />
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </>
          )}
        </nav>

        {/* Bottom area */}
        <div className="p-3 border-t border-surface-border dark:border-dark-border flex flex-col gap-2">
          <NavLink
            to="/app/settings"
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200',
                'text-surface-text2 dark:text-dark-text2',
                isActive
                  ? 'bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300'
                  : 'hover:bg-surface-2 dark:hover:bg-dark-surface2 hover:text-surface-text dark:hover:text-dark-text',
              )
            }
          >
            {({ isActive }) => (
              <>
                <Settings
                  size={18}
                  className={cn('flex-shrink-0', isActive && 'text-brand-600 dark:text-brand-400')}
                />
                <AnimatePresence>
                  {sidebarOpen && (
                    <motion.span
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -8 }}
                      className="text-sm font-medium whitespace-nowrap"
                    >
                      Settings
                    </motion.span>
                  )}
                </AnimatePresence>
              </>
            )}
          </NavLink>

          <ThemeToggle
            className={cn('transition-all', sidebarOpen ? 'w-full justify-start gap-3 px-3' : '')}
          />
        </div>

        {/* Collapse button */}
        <button
          onClick={toggleSidebar}
          className={cn(
            'absolute top-5 -right-3 z-10',
            'w-6 h-6 rounded-full',
            'bg-surface dark:bg-dark-surface border border-surface-border dark:border-dark-border',
            'flex items-center justify-center',
            'text-surface-text2 dark:text-dark-text2',
            'hover:text-brand-600 dark:hover:text-brand-400',
            'shadow-sm transition-colors',
          )}
        >
          {sidebarOpen ? <ChevronLeft size={12} /> : <ChevronRight size={12} />}
        </button>
      </motion.aside>

      {/* New project modal */}
      <Modal
        isOpen={showCreate}
        onClose={() => { setShowCreate(false); setNewName('') }}
        title="New Project"
        size="sm"
      >
        <div className="p-6 space-y-4">
          <p className="text-sm text-surface-text2 dark:text-dark-text2">
            Give your project a name to get started.
          </p>
          <Input
            label="Project Name"
            placeholder="e.g. Web Design for Local Restaurants"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreateProject()}
            autoFocus
          />
          <div className="flex gap-3 justify-end pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => { setShowCreate(false); setNewName('') }}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={createMutation.isPending}
              disabled={!newName.trim()}
              onClick={handleCreateProject}
            >
              Create
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
