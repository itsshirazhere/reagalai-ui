import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getProject } from '../lib/api'
import { useAppStore } from '../store'
import ChatInterface from '../components/project/ChatInterface'
import ProfilePanel from '../components/project/ProfilePanel'

export default function ProjectWorkspace() {
  const navigate = useNavigate()
  const { activeProjectId } = useAppStore()

  // Redirect if no active project
  useEffect(() => {
    if (!activeProjectId) {
      navigate('/app/projects', { replace: true })
    }
  }, [activeProjectId, navigate])

  const { data: project, isLoading, isError } = useQuery({
    queryKey: ['project', activeProjectId],
    queryFn: () => getProject(activeProjectId!),
    enabled: !!activeProjectId,
    retry: 1,
  })

  // Also redirect if project doesn't exist
  useEffect(() => {
    if (isError) {
      navigate('/app/projects', { replace: true })
    }
  }, [isError, navigate])

  if (!activeProjectId) return null

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-sm text-surface-text2 dark:text-dark-text2">Loading workspace…</div>
      </div>
    )
  }

  if (!project) return null

  return (
    <div className="flex h-full overflow-hidden">
      {/* Chat panel — 55% */}
      <div className="flex flex-col w-[55%] min-w-0 border-r border-surface-border dark:border-dark-border overflow-hidden">
        <ChatInterface
          projectId={activeProjectId}
        />
      </div>

      {/* Profile panel — 45% */}
      <div className="flex flex-col w-[45%] min-w-0 overflow-hidden bg-surface dark:bg-dark-surface">
        <ProfilePanel projectId={activeProjectId} />
      </div>
    </div>
  )
}
