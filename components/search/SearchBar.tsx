'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  MagnifyingGlassIcon, 
  XMarkIcon,
  ClockIcon,
  TrendingUpIcon
} from '@heroicons/react/24/outline'
import { useSearchSuggestions } from '@/hooks/useSearch'
import { cn } from '@/lib/utils'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  onSearch?: (query: string) => void
  placeholder?: string
  className?: string
  showSuggestions?: boolean
  recentSearches?: string[]
}

export default function SearchBar({
  value,
  onChange,
  onSearch,
  placeholder = "Search for talent, skills, or location...",
  className,
  showSuggestions = true,
  recentSearches = []
}: SearchBarProps) {
  const [isFocused, setIsFocused] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  
  const { suggestions, loading: suggestionsLoading } = useSearchSuggestions(value)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !inputRef.current?.contains(event.target as Node)
      ) {
        setShowDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    onChange(newValue)
    setShowDropdown(newValue.length > 0 || recentSearches.length > 0)
  }

  const handleInputFocus = () => {
    setIsFocused(true)
    setShowDropdown(value.length > 0 || recentSearches.length > 0)
  }

  const handleInputBlur = () => {
    setIsFocused(false)
    // Delay hiding dropdown to allow for clicks
    setTimeout(() => setShowDropdown(false), 150)
  }

  const handleSuggestionClick = (suggestion: string) => {
    onChange(suggestion)
    setShowDropdown(false)
    onSearch?.(suggestion)
    inputRef.current?.blur()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      setShowDropdown(false)
      onSearch?.(value)
      inputRef.current?.blur()
    } else if (e.key === 'Escape') {
      setShowDropdown(false)
      inputRef.current?.blur()
    }
  }

  const clearSearch = () => {
    onChange('')
    setShowDropdown(false)
    inputRef.current?.focus()
  }

  const hasContent = value.length > 0
  const showRecentSearches = !hasContent && recentSearches.length > 0
  const showSuggestionsDropdown = showSuggestions && showDropdown && (hasContent || showRecentSearches)

  return (
    <div className={cn("relative w-full", className)}>
      {/* Search Input */}
      <div className={cn(
        "relative flex items-center bg-white border rounded-xl transition-all duration-200",
        isFocused 
          ? "border-primary-500 ring-2 ring-primary-500/20 shadow-lg" 
          : "border-gray-300 shadow-sm hover:border-gray-400"
      )}>
        <div className="absolute left-4 flex items-center pointer-events-none">
          <MagnifyingGlassIcon className={cn(
            "h-5 w-5 transition-colors",
            isFocused ? "text-primary-500" : "text-gray-400"
          )} />
        </div>
        
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full pl-12 pr-12 py-4 text-lg bg-transparent border-0 focus:outline-none placeholder-gray-500"
        />
        
        {hasContent && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={clearSearch}
            className="absolute right-4 p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
          >
            <XMarkIcon className="h-4 w-4" />
          </motion.button>
        )}
      </div>

      {/* Suggestions Dropdown */}
      <AnimatePresence>
        {showSuggestionsDropdown && (
          <motion.div
            ref={dropdownRef}
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-lg z-50 max-h-80 overflow-y-auto"
          >
            {/* Recent Searches */}
            {showRecentSearches && (
              <div className="p-3 border-b border-gray-100">
                <div className="flex items-center text-xs font-medium text-gray-500 mb-2">
                  <ClockIcon className="h-4 w-4 mr-1" />
                  Recent Searches
                </div>
                <div className="space-y-1">
                  {recentSearches.slice(0, 3).map((search, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(search)}
                      className="w-full text-left px-2 py-1 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
                    >
                      {search}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Search Suggestions */}
            {hasContent && (
              <div className="p-3">
                {suggestionsLoading ? (
                  <div className="flex items-center justify-center py-4">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-500"></div>
                  </div>
                ) : suggestions.length > 0 ? (
                  <>
                    <div className="flex items-center text-xs font-medium text-gray-500 mb-2">
                      <TrendingUpIcon className="h-4 w-4 mr-1" />
                      Suggestions
                    </div>
                    <div className="space-y-1">
                      {suggestions.map((suggestion, index) => (
                        <motion.button
                          key={index}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          onClick={() => handleSuggestionClick(suggestion)}
                          className="w-full text-left px-2 py-2 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-700 rounded-md transition-colors"
                        >
                          <div className="flex items-center">
                            <MagnifyingGlassIcon className="h-4 w-4 mr-2 text-gray-400" />
                            {suggestion}
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-4 text-sm text-gray-500">
                    No suggestions found
                  </div>
                )}
              </div>
            )}

            {/* Quick Search Tips */}
            {!hasContent && recentSearches.length === 0 && (
              <div className="p-4 border-t border-gray-100">
                <div className="text-xs font-medium text-gray-500 mb-2">
                  Try searching for:
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {['React Developer', 'UI Designer', 'Toronto', 'Remote', 'Beginner', 'Full-time'].map((tip) => (
                    <button
                      key={tip}
                      onClick={() => handleSuggestionClick(tip)}
                      className="text-left px-2 py-1 text-xs text-primary-600 hover:bg-primary-50 rounded-md transition-colors"
                    >
                      {tip}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}