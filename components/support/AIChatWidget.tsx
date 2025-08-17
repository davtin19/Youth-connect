'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  XMarkIcon,
  ChatBubbleLeftRightIcon,
  PaperAirplaneIcon,
  HandThumbUpIcon,
  HandThumbDownIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline'
import { useAuth } from '@/hooks/useAuth'
import { youthConnectAI } from '@/lib/ai-service'
import type { ChatMessage, UserContext } from '@/lib/ai-service'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'

export default function AIChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`)
  
  const { user, profile } = useAuth()
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      // Send welcome message when first opened
      const welcomeMessage: ChatMessage = {
        id: 'welcome',
        type: 'ai',
        message: `Hello! I'm your YouthConnect AI assistant. I'm here to help you navigate the platform, answer questions about profile creation, talent discovery, safety guidelines, and more. How can I assist you today?`,
        timestamp: new Date(),
        suggestedActions: youthConnectAI.getCommonQuestions(profile?.role || user?.user_metadata?.role).slice(0, 3).map(q => ({
          type: 'quick_question',
          label: q.question,
          action: q.question
        }))
      }
      setMessages([welcomeMessage])
    }
  }, [isOpen, messages.length, profile, user])

  const sendMessage = async (message: string) => {
    if (!message.trim()) return

    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      message: message,
      timestamp: new Date()
    }
    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsTyping(true)

    // Prepare user context
    const userContext: UserContext = {
      userId: user?.id,
      sessionId: sessionId,
      role: profile?.role || user?.user_metadata?.role,
      location: profile?.location || 'Canada',
      language: navigator.language.startsWith('fr') ? 'fr' : 'en'
    }

    try {
      const aiResponse = await youthConnectAI.processQuery(message, userContext)
      setMessages(prev => [...prev, aiResponse])
    } catch (error) {
      console.error('Error getting AI response:', error)
      const errorMessage: ChatMessage = {
        id: Date.now().toString(),
        type: 'error',
        message: "I'm sorry, I'm having trouble right now. Please try again or contact human support.",
        timestamp: new Date(),
        suggestedActions: [
          { type: 'retry', label: 'Try Again' },
          { type: 'contact_support', label: 'Contact Human Support' }
        ]
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsTyping(false)
    }
  }

  const handleSuggestedAction = (action: any) => {
    if (action.type === 'quick_question' || action.type === 'retry') {
      sendMessage(action.label)
    } else if (action.action && action.action.startsWith('/')) {
      window.location.href = action.action
    } else if (action.type === 'contact_support') {
      window.location.href = '/support'
    }
  }

  const rateResponse = async (messageId: string, rating: 'helpful' | 'not_helpful') => {
    try {
      await youthConnectAI.rateResponse(messageId, rating)
      // Update the message to show it was rated
      setMessages(prev => prev.map(msg => 
        msg.id === messageId 
          ? { ...msg, rated: true, rating }
          : msg
      ))
    } catch (error) {
      console.error('Error rating response:', error)
    }
  }

  const MessageBubble = ({ message }: { message: ChatMessage }) => {
    const isUser = message.type === 'user'
    const isEscalation = message.type === 'escalation'
    const isError = message.type === 'error'

    return (
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3 }}
        className={cn(
          'flex mb-4',
          isUser ? 'justify-end' : 'justify-start'
        )}
      >
        <div className={cn(
          'max-w-xs lg:max-w-md px-4 py-3 rounded-2xl',
          isUser 
            ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white'
            : isEscalation
            ? 'bg-red-50 border border-red-200 text-red-800'
            : isError
            ? 'bg-yellow-50 border border-yellow-200 text-yellow-800'
            : 'bg-gray-100 text-gray-800'
        )}>
          {/* Message Icon */}
          {!isUser && (
            <div className="flex items-center mb-2">
              {isEscalation && <ExclamationTriangleIcon className="w-4 h-4 mr-2" />}
              <span className="text-xs font-medium">
                {isEscalation ? 'Escalated to Support' : 'YouthConnect Assistant'}
              </span>
            </div>
          )}

          <p className="text-sm leading-relaxed whitespace-pre-wrap">
            {message.message}
          </p>

          {/* Suggested Actions */}
          {message.suggestedActions && message.suggestedActions.length > 0 && (
            <div className="mt-3 space-y-2">
              {message.suggestedActions.map((action, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestedAction(action)}
                  className="block w-full text-left px-3 py-2 text-xs bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
                >
                  {action.label}
                </button>
              ))}
            </div>
          )}

          {/* Rating Buttons for AI responses */}
          {!isUser && message.type === 'ai' && !(message as any).rated && (
            <div className="flex items-center space-x-2 mt-3 pt-2 border-t border-gray-200">
              <span className="text-xs text-gray-500">Was this helpful?</span>
              <button
                onClick={() => rateResponse(message.id, 'helpful')}
                className="p-1 text-gray-400 hover:text-green-600 transition-colors"
              >
                <HandThumbUpIcon className="w-4 h-4" />
              </button>
              <button
                onClick={() => rateResponse(message.id, 'not_helpful')}
                className="p-1 text-gray-400 hover:text-red-600 transition-colors"
              >
                <HandThumbDownIcon className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Rating confirmation */}
          {(message as any).rated && (
            <div className="mt-2 pt-2 border-t border-gray-200">
              <span className="text-xs text-gray-500">
                Thank you for your feedback!
              </span>
            </div>
          )}

          <div className="text-xs text-gray-500 mt-2">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
      </motion.div>
    )
  }

  const TypingIndicator = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex justify-start mb-4"
    >
      <div className="bg-gray-100 rounded-2xl px-4 py-3 max-w-xs">
        <div className="flex items-center space-x-1">
          <div className="flex space-x-1">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-2 h-2 bg-gray-400 rounded-full"
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.5, 1, 0.5]
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: i * 0.2
                }}
              />
            ))}
          </div>
          <span className="text-xs text-gray-500 ml-2">
            YouthConnect Assistant is typing...
          </span>
        </div>
      </div>
    </motion.div>
  )

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {/* Chat Toggle Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => setIsOpen(true)}
            className="w-14 h-14 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center group"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <ChatBubbleLeftRightIcon className="w-6 h-6 group-hover:scale-110 transition-transform" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="absolute bottom-0 right-0 w-96 h-[32rem] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden"
          >
            {/* Chat Header */}
            <div className="p-4 bg-gradient-to-r from-primary-600 to-primary-700 text-white flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <ChatBubbleLeftRightIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold">YouthConnect Assistant</h3>
                  <p className="text-sm opacity-90">
                    {isTyping ? 'Typing...' : 'Online • Usually replies instantly'}
                  </p>
                </div>
              </div>
              
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/20 rounded-full transition-colors"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (
                <MessageBubble key={message.id} message={message} />
              ))}
              
              <AnimatePresence>
                {isTyping && <TypingIndicator />}
              </AnimatePresence>
              
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-gray-200 bg-gray-50">
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  sendMessage(inputValue)
                }}
                className="flex space-x-2"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Ask me anything about YouthConnect..."
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                  disabled={isTyping}
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isTyping}
                  className="px-4 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                >
                  {isTyping ? (
                    <ArrowPathIcon className="w-5 h-5 animate-spin" />
                  ) : (
                    <PaperAirplaneIcon className="w-5 h-5" />
                  )}
                </button>
              </form>
              
              <div className="mt-2 text-xs text-gray-500 text-center">
                Powered by AI • For urgent issues, contact human support
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}