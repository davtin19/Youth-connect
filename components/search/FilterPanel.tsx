'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  FunnelIcon,
  XMarkIcon,
  MapPinIcon,
  AcademicCapIcon,
  ClockIcon,
  CheckIcon,
  ChevronDownIcon
} from '@heroicons/react/24/outline'
import { Button } from '@/components/ui/Button'
import { useFilterOptions } from '@/hooks/useSearch'
import { cn } from '@/lib/utils'

interface FilterPanelProps {
  filters: any
  onFiltersChange: (filters: any) => void
  totalResults: number
  className?: string
}

export default function FilterPanel({
  filters,
  onFiltersChange,
  totalResults,
  className
}: FilterPanelProps) {
  const [isOpen, setIsOpen] = useState(false)
  const { locationOptions, skillOptions, loading } = useFilterOptions()

  const updateFilter = (key: string, value: any) => {
    onFiltersChange({ [key]: value })
  }

  const toggleSkill = (skill: string) => {
    const currentSkills = filters.skills || []
    const newSkills = currentSkills.includes(skill)
      ? currentSkills.filter((s: string) => s !== skill)
      : [...currentSkills, skill]
    updateFilter('skills', newSkills)
  }

  const clearFilters = () => {
    onFiltersChange({
      location: 'all',
      skills: [],
      experience: 'all',
      availability: 'all',
      isRemote: false,
      sortBy: 'newest'
    })
  }

  const hasActiveFilters = 
    filters.location !== 'all' ||
    filters.skills.length > 0 ||
    filters.experience !== 'all' ||
    filters.availability !== 'all' ||
    filters.isRemote

  const activeFilterCount = [
    filters.location !== 'all',
    filters.skills.length > 0,
    filters.experience !== 'all',
    filters.availability !== 'all',
    filters.isRemote
  ].filter(Boolean).length

  return (
    <div className={cn("relative", className)}>
      {/* Filter Toggle Button */}
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2"
      >
        <FunnelIcon className="h-4 w-4" />
        <span>Filters</span>
        {activeFilterCount > 0 && (
          <span className="bg-primary-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            {activeFilterCount}
          </span>
        )}
        <ChevronDownIcon 
          className={cn(
            "h-4 w-4 transition-transform",
            isOpen && "rotate-180"
          )} 
        />
      </Button>

      {/* Filter Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="absolute top-full left-0 mt-2 w-96 bg-white border border-gray-200 rounded-xl shadow-lg z-40 p-6"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Filter Talent
              </h3>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-500">
                  {totalResults} results
                </span>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
                >
                  <XMarkIcon className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-6 max-h-96 overflow-y-auto">
              {/* Location Filter */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-3">
                  <MapPinIcon className="h-4 w-4 mr-2" />
                  Location
                </label>
                <select
                  value={filters.location}
                  onChange={(e) => updateFilter('location', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="all">All Locations</option>
                  <option value="remote">Remote Only</option>
                  {locationOptions.map((location) => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
              </div>

              {/* Experience Level */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-3">
                  <AcademicCapIcon className="h-4 w-4 mr-2" />
                  Experience Level
                </label>
                <div className="space-y-2">
                  {[
                    { value: 'all', label: 'All Levels' },
                    { value: 'beginner', label: 'Beginner' },
                    { value: 'intermediate', label: 'Intermediate' },
                    { value: 'advanced', label: 'Advanced' }
                  ].map((option) => (
                    <label
                      key={option.value}
                      className="flex items-center cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="experience"
                        value={option.value}
                        checked={filters.experience === option.value}
                        onChange={(e) => updateFilter('experience', e.target.value)}
                        className="text-primary-600 focus:ring-primary-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">
                        {option.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Availability */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-3">
                  <ClockIcon className="h-4 w-4 mr-2" />
                  Availability
                </label>
                <div className="space-y-2">
                  {[
                    { value: 'all', label: 'All Types' },
                    { value: 'internship', label: 'Internship' },
                    { value: 'part_time', label: 'Part-time' },
                    { value: 'project_based', label: 'Project-based' },
                    { value: 'full_time', label: 'Full-time' }
                  ].map((option) => (
                    <label
                      key={option.value}
                      className="flex items-center cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="availability"
                        value={option.value}
                        checked={filters.availability === option.value}
                        onChange={(e) => updateFilter('availability', e.target.value)}
                        className="text-primary-600 focus:ring-primary-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">
                        {option.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Remote Work */}
              <div>
                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.isRemote}
                    onChange={(e) => updateFilter('isRemote', e.target.checked)}
                    className="text-primary-600 focus:ring-primary-500 rounded"
                  />
                  <span className="ml-2 text-sm font-medium text-gray-700">
                    Remote Work Available
                  </span>
                </label>
              </div>

              {/* Skills Filter */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-3 block">
                  Skills
                </label>
                {loading ? (
                  <div className="animate-pulse space-y-2">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="h-6 bg-gray-200 rounded" />
                    ))}
                  </div>
                ) : (
                  <div className="max-h-40 overflow-y-auto space-y-2">
                    {skillOptions.slice(0, 20).map((skill) => {
                      const isSelected = filters.skills.includes(skill)
                      return (
                        <motion.button
                          key={skill}
                          onClick={() => toggleSkill(skill)}
                          className={cn(
                            "flex items-center justify-between w-full px-3 py-2 text-sm rounded-lg transition-colors",
                            isSelected
                              ? "bg-primary-100 text-primary-700 border border-primary-300"
                              : "bg-gray-50 text-gray-700 hover:bg-gray-100"
                          )}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <span>{skill}</span>
                          {isSelected && (
                            <CheckIcon className="h-4 w-4 text-primary-600" />
                          )}
                        </motion.button>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Sort Options */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-3 block">
                  Sort by
                </label>
                <select
                  value={filters.sortBy}
                  onChange={(e) => updateFilter('sortBy', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="newest">Newest First</option>
                  <option value="featured">Featured</option>
                  <option value="experience">Experience Level</option>
                  <option value="location">Location</option>
                </select>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-between pt-4 mt-6 border-t border-gray-200">
              <Button
                variant="ghost"
                onClick={clearFilters}
                disabled={!hasActiveFilters}
                className="text-sm"
              >
                Clear All
              </Button>
              <Button
                onClick={() => setIsOpen(false)}
                className="text-sm"
              >
                Apply Filters
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}