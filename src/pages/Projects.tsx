import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Plus, FolderOpen } from 'lucide-react'
import { getProjects, createProject, deleteProject } from '../lib/api'
import { useAppStore } from '../store'
import { useToast } from '../components/ui/Toast'
import ProjectCard from '../components/project/ProjectCard'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import Input from '../components/ui/Input'

export default function Projects() {
  const navigate = useNavigate()
  const toast = useToast()
  const queryClient = useQueryClient()
  const { activeProjectId, setActiveProject } = useAppStore()

  const [showCreate, setShowCreate] = useState(false)
  const [projectName, setProjectName] = useState('')

  const { data: projects = [], isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: getProjects,
    staleTime: 10_000,
  })

  const createMutation = useMutation({
    mutationFn: (name: string) => createProject(name),
    onSuccess: (project) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      setShowCreate(false)
      setProjectName('')
      setActiveProject(project.id)
      navigate('/app/workspace')
      toast.success('Project created', `"${project.name}" is ready to use.`)
    },
    onError: () => toast.error('Failed to create project'),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteProject,
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      if (activeProjectId === deletedId) {
        setActiveProject(null)
      }
      toast.success('Project deleted')
    },
    onError: () => toast.error('Failed to delete project'),
  })

  const handleOpen = (id: string) => {
    setActiveProject(id)
    navigate('/app/workspace')
  }

  const handleCreate = () => {
    const name = projectName.trim()
    if (!name) return
    createMutation.mutate(name)
  }

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-text dark:text-dark-text">
            Your Projects
          </h1>
          <p className="text-sm text-surface-text2 dark:text-dark-text2 mt-0.5">
            Each project is an independent ICP workspace with its own leads and pipeline.
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus size={16} />}
          onClick={() => setShowCreate(true)}
        >
          New Project
        </Button>
      </div>

      {/* Project grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-48 rounded-2xl bg-surface dark:bg-dark-surface border border-surface-border dark:border-dark-border animate-pulse"
            />
          ))}
        </div>
      ) : projects.length === 0 ? (
        // Empty state
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-24 text-center"
        >
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-brand-600/10 to-accent-600/10 flex items-center justify-center mb-6">
            <FolderOpen size={36} className="text-brand-500" />
          </div>
          <h2 className="text-xl font-bold text-surface-text dark:text-dark-text mb-2">
            Create your first project
          </h2>
          <p className="text-sm text-surface-text2 dark:text-dark-text2 max-w-md leading-relaxed mb-8">
            A project is your ICP workspace. Chat with Reagal AI to describe your business,
            build your ideal customer profile, and run targeted lead discovery — all in one place.
          </p>
          <Button
            variant="primary"
            size="lg"
            leftIcon={<Plus size={18} />}
            onClick={() => setShowCreate(true)}
          >
            Create Project
          </Button>
        </motion.div>
      ) : (
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.06 } },
          }}
        >
          {projects.map((project) => (
            <motion.div
              key={project.id}
              variants={{
                hidden: { opacity: 0, y: 12 },
                visible: { opacity: 1, y: 0 },
              }}
            >
              <ProjectCard
                project={project}
                isActive={activeProjectId === project.id}
                onOpen={handleOpen}
                onDelete={(id) => deleteMutation.mutate(id)}
              />
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Create project modal */}
      <Modal
        isOpen={showCreate}
        onClose={() => { setShowCreate(false); setProjectName('') }}
        title="New Project"
        size="sm"
      >
        <div className="p-6 space-y-4">
          <p className="text-sm text-surface-text2 dark:text-dark-text2">
            Give your project a descriptive name — you can always rename it later.
          </p>
          <Input
            label="Project Name"
            placeholder="e.g. Web Design for Local Restaurants"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            autoFocus
          />
          <div className="flex gap-3 justify-end pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => { setShowCreate(false); setProjectName('') }}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={createMutation.isPending}
              disabled={!projectName.trim()}
              onClick={handleCreate}
            >
              Create
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
