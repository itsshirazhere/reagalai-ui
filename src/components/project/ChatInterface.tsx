import { useState, useRef, useEffect, useCallback } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Trash2, Zap, CheckCircle2 } from 'lucide-react'
import { getChatHistory, sendChatMessage, clearChatHistory, type ChatMessage } from '../../lib/api'
import { useToast } from '../ui/Toast'
import { cn } from '../../lib/utils'
import Button from '../ui/Button'
import Modal from '../ui/Modal'

interface ChatInterfaceProps {
  projectId: string
  onProfileUpdate?: () => void
  onProfileComplete?: () => void
}

function ThinkingIndicator() {
  return (
    <div className="flex items-center gap-3 py-2">
      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-600 to-accent-600 flex items-center justify-center flex-shrink-0 shadow-brand">
        <Zap size={13} className="text-white" />
      </div>
      <div className="flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-surface dark:bg-dark-surface border border-surface-border dark:border-dark-border">
        <span className="text-xs text-surface-text2 dark:text-dark-text2 mr-1">Reagal AI is thinking</span>
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-brand-500"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }}
          />
        ))}
      </div>
    </div>
  )
}

function MessageBubble({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === 'user'
  const time = new Date(msg.created_at).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  })

  if (isUser) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-end"
      >
        <div className="group relative max-w-[75%]">
          <div className="px-4 py-3 rounded-2xl rounded-tr-sm bg-gradient-to-br from-brand-600 to-accent-600 text-white text-sm leading-relaxed shadow-brand">
            {msg.content}
          </div>
          <p className="text-[10px] text-surface-text2 dark:text-dark-text2 text-right mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {time}
          </p>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-start gap-3"
    >
      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-600 to-accent-600 flex items-center justify-center flex-shrink-0 shadow-brand mt-1">
        <Zap size={13} className="text-white" />
      </div>
      <div className="group relative max-w-[80%]">
        <p className="text-[10px] font-semibold text-brand-600 dark:text-brand-400 mb-1">
          Reagal AI
        </p>
        <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-surface dark:bg-dark-surface border border-surface-border dark:border-dark-border text-sm text-surface-text dark:text-dark-text leading-relaxed">
          {msg.content}
        </div>
        <p className="text-[10px] text-surface-text2 dark:text-dark-text2 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {time}
        </p>
      </div>
    </motion.div>
  )
}

export default function ChatInterface({
  projectId,
  onProfileUpdate,
  onProfileComplete,
}: ChatInterfaceProps) {
  const toast = useToast()
  const queryClient = useQueryClient()
  const [input, setInput] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)
  const [isComplete, setIsComplete] = useState(false)
  const [optimisticMessages, setOptimisticMessages] = useState<ChatMessage[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const { data: history = [], isLoading } = useQuery({
    queryKey: ['chat-history', projectId],
    queryFn: () => getChatHistory(projectId),
    staleTime: 0,
  })

  const sendMutation = useMutation({
    mutationFn: ({ message }: { message: string }) =>
      sendChatMessage(projectId, message),
    onMutate: ({ message }) => {
      // Optimistically add user message
      const tempMsg: ChatMessage = {
        id: `temp-${Date.now()}`,
        role: 'user',
        content: message,
        created_at: new Date().toISOString(),
      }
      setOptimisticMessages([tempMsg])
    },
    onSuccess: (response) => {
      setOptimisticMessages([])
      queryClient.invalidateQueries({ queryKey: ['chat-history', projectId] })
      if (response.is_profile_complete) {
        setIsComplete(true)
        onProfileComplete?.()
      }
      if (Object.keys(response.profile_update).length > 0) {
        queryClient.invalidateQueries({ queryKey: ['project-profile', projectId] })
        onProfileUpdate?.()
      }
    },
    onError: () => {
      setOptimisticMessages([])
      toast.error('Failed to send message', 'Please try again.')
    },
  })

  const clearMutation = useMutation({
    mutationFn: () => clearChatHistory(projectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chat-history', projectId] })
      setIsComplete(false)
      toast.success('Chat history cleared')
    },
    onError: () => toast.error('Failed to clear history'),
  })

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [history, optimisticMessages, sendMutation.isPending])

  // Auto-resize textarea
  const handleTextareaChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setInput(e.target.value)
      const ta = e.target
      ta.style.height = 'auto'
      ta.style.height = `${Math.min(ta.scrollHeight, 160)}px`
    },
    [],
  )

  const handleSend = useCallback(() => {
    const message = input.trim()
    if (!message || sendMutation.isPending) return
    setInput('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
    sendMutation.mutate({ message })
  }, [input, sendMutation])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        handleSend()
      }
    },
    [handleSend],
  )

  const allMessages = [...history, ...optimisticMessages]

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-surface-border dark:border-dark-border flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-600 to-accent-600 flex items-center justify-center shadow-brand">
            <Zap size={13} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-surface-text dark:text-dark-text">
              Reagal AI
            </p>
            <p className="text-[10px] text-surface-text2 dark:text-dark-text2">
              Sales Discovery Assistant
            </p>
          </div>
        </div>
        {history.length > 0 && (
          <button
            onClick={() => setConfirmClear(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-surface-text2 dark:text-dark-text2 hover:text-danger-light hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors"
          >
            <Trash2 size={12} />
            Clear
          </button>
        )}
      </div>

      {/* Profile complete banner */}
      <AnimatePresence>
        {isComplete && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mx-4 mt-3 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 text-sm font-medium"
          >
            <CheckCircle2 size={16} />
            Profile complete — you're ready to run discovery!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-sm text-surface-text2 dark:text-dark-text2">Loading…</div>
          </div>
        ) : allMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-600/10 to-accent-600/10 flex items-center justify-center mb-4">
              <Zap size={24} className="text-brand-500" />
            </div>
            <h3 className="text-sm font-semibold text-surface-text dark:text-dark-text mb-2">
              Start a conversation
            </h3>
            <p className="text-xs text-surface-text2 dark:text-dark-text2 max-w-xs leading-relaxed">
              Tell me about your business — what service do you offer and who are your ideal clients?
            </p>
          </div>
        ) : (
          <>
            {allMessages.map((msg) => (
              <MessageBubble key={msg.id} msg={msg} />
            ))}
            {sendMutation.isPending && <ThinkingIndicator />}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="flex-shrink-0 p-4 border-t border-surface-border dark:border-dark-border">
        <div className={cn(
          'flex items-end gap-2 p-2 rounded-2xl border transition-all duration-200',
          'bg-surface-2 dark:bg-dark-surface2',
          'border-surface-border dark:border-dark-border',
          'focus-within:border-brand-400 dark:focus-within:border-brand-600',
          'focus-within:ring-2 focus-within:ring-brand-500/20',
        )}>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder="Describe your business…"
            rows={1}
            disabled={sendMutation.isPending}
            className={cn(
              'flex-1 resize-none bg-transparent text-sm text-surface-text dark:text-dark-text',
              'placeholder:text-surface-text2 dark:placeholder:text-dark-text2',
              'focus:outline-none leading-relaxed px-2 py-1.5',
              'disabled:opacity-60',
            )}
            style={{ minHeight: '36px', maxHeight: '160px' }}
          />
          <Button
            size="sm"
            variant="primary"
            onClick={handleSend}
            disabled={!input.trim() || sendMutation.isPending}
            loading={sendMutation.isPending}
            className="flex-shrink-0 rounded-xl"
          >
            <Send size={14} />
          </Button>
        </div>
        <p className="text-[10px] text-surface-text2 dark:text-dark-text2 mt-1.5 px-2">
          Enter to send · Shift+Enter for new line
        </p>
      </div>

      {/* Clear confirmation */}
      <Modal
        isOpen={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="Clear Chat History"
        size="sm"
      >
        <div className="p-6 space-y-4">
          <p className="text-sm text-surface-text dark:text-dark-text">
            This will permanently delete all messages in this conversation. The profile data will be
            preserved.
          </p>
          <div className="flex gap-3 justify-end">
            <Button variant="outline" size="sm" onClick={() => setConfirmClear(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              loading={clearMutation.isPending}
              onClick={() => {
                setConfirmClear(false)
                clearMutation.mutate()
              }}
            >
              Clear History
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
