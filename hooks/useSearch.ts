'use client'

import { useState, useCallback, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { debounce } from '@/lib/utils'
import type { Tables } from '@/lib/supabase'

interface SearchFilters {
  location: string
  skills: string[]
  experience: string
  availability: string
  isRemote: boolean
  minAge?: number
  maxAge?: number
  sortBy: 'newest' | 'featured' | 'experience' | 'location'
}

interface SearchResult extends Tables<'profiles'> {
  users: Pick<Tables<'users'>, 'email' | 'role' | 'created_at'>
  projects: Array<Pick<Tables<'projects'>, 'id' | 'title' | 'technologies' | 'images' | 'is_featured'>>
  _count?: {
    projects: number
    references: number
  }
}

export const useSearch = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState<SearchFilters>({
    location: 'all',
    skills: [],
    experience: 'all',
    availability: 'all',
    isRemote: false,
    sortBy: 'newest'
  })
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [totalCount, setTotalCount] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const resultsPerPage = 20

  const debouncedSearch = useCallback(
    debounce(async (term: string, currentFilters: SearchFilters, page: number = 1) => {
      setLoading(true)
      
      try {
        let query = supabase
          .from('profiles')
          .select(`
            *,
            users!inner(email, role, created_at),
            projects(id, title, technologies, images, is_featured)
          `)
          .eq('users.role', 'youth')

        // Text search across multiple fields
        if (term.trim()) {
          query = query.or(`
            first_name.ilike.%${term}%,
            last_name.ilike.%${term}%,
            bio.ilike.%${term}%,
            skills.cs.{${term}},
            location.ilike.%${term}%
          `)
        }

        // Apply filters
        if (currentFilters.location !== 'all') {
          if (currentFilters.location === 'remote') {
            query = query.eq('is_remote_ready', true)
          } else {
            query = query.ilike('location', `%${currentFilters.location}%`)
          }
        }

        if (currentFilters.skills.length > 0) {
          query = query.overlaps('skills', currentFilters.skills)
        }

        if (currentFilters.experience !== 'all') {
          query = query.eq('experience_level', currentFilters.experience)
        }

        if (currentFilters.availability !== 'all') {
          query = query.eq('availability', currentFilters.availability)
        }

        if (currentFilters.isRemote) {
          query = query.eq('is_remote_ready', true)
        }

        // Age filtering (if date_of_birth exists)
        if (currentFilters.minAge || currentFilters.maxAge) {
          const currentYear = new Date().getFullYear()
          if (currentFilters.maxAge) {
            const minBirthYear = currentYear - currentFilters.maxAge
            query = query.gte('date_of_birth', `${minBirthYear}-01-01`)
          }
          if (currentFilters.minAge) {
            const maxBirthYear = currentYear - currentFilters.minAge
            query = query.lte('date_of_birth', `${maxBirthYear}-12-31`)
          }
        }

        // Sorting
        switch (currentFilters.sortBy) {
          case 'newest':
            query = query.order('created_at', { ascending: false })
            break
          case 'featured':
            // Featured profiles first (you might want to add a featured field)
            query = query.order('users(created_at)', { ascending: false })
            break
          case 'experience':
            query = query.order('experience_level', { ascending: false })
            break
          case 'location':
            query = query.order('location', { ascending: true })
            break
        }

        // Pagination
        const from = (page - 1) * resultsPerPage
        const to = from + resultsPerPage - 1
        query = query.range(from, to)

        const { data, error, count } = await query

        if (error) {
          console.error('Search error:', error)
          setResults([])
          setTotalCount(0)
        } else {
          const newResults = data || []
          
          if (page === 1) {
            setResults(newResults)
          } else {
            setResults(prev => [...prev, ...newResults])
          }
          
          setTotalCount(count || 0)
          setHasMore(newResults.length === resultsPerPage)
        }
      } catch (error) {
        console.error('Search error:', error)
        setResults([])
        setTotalCount(0)
      } finally {
        setLoading(false)
      }
    }, 300),
    []
  )

  useEffect(() => {
    debouncedSearch(searchTerm, filters, 1)
    setCurrentPage(1)
  }, [searchTerm, filters, debouncedSearch])

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      const nextPage = currentPage + 1
      setCurrentPage(nextPage)
      debouncedSearch(searchTerm, filters, nextPage)
    }
  }, [currentPage, loading, hasMore, searchTerm, filters, debouncedSearch])

  const updateFilters = useCallback((newFilters: Partial<SearchFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
  }, [])

  const clearFilters = useCallback(() => {
    setFilters({
      location: 'all',
      skills: [],
      experience: 'all',
      availability: 'all',
      isRemote: false,
      sortBy: 'newest'
    })
    setSearchTerm('')
  }, [])

  const clearSearch = useCallback(() => {
    setSearchTerm('')
  }, [])

  return {
    searchTerm,
    setSearchTerm,
    filters,
    updateFilters,
    results,
    loading,
    totalCount,
    hasMore,
    loadMore,
    clearFilters,
    clearSearch,
    currentPage
  }
}

// Hook for getting filter options
export const useFilterOptions = () => {
  const [locationOptions, setLocationOptions] = useState<string[]>([])
  const [skillOptions, setSkillOptions] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchFilterOptions = async () => {
      try {
        // Get unique locations
        const { data: locations } = await supabase
          .from('profiles')
          .select('location')
          .not('location', 'is', null)

        // Get unique skills
        const { data: profiles } = await supabase
          .from('profiles')
          .select('skills')
          .not('skills', 'is', null)

        const uniqueLocations = [
          ...new Set(
            locations
              ?.map(p => p.location)
              .filter(Boolean)
              .sort()
          )
        ].slice(0, 20) // Limit to top 20 locations

        const allSkills = profiles
          ?.flatMap(p => p.skills || [])
          .filter(Boolean) || []
        
        const skillCounts = allSkills.reduce((acc, skill) => {
          acc[skill] = (acc[skill] || 0) + 1
          return acc
        }, {} as Record<string, number>)

        const uniqueSkills = Object.entries(skillCounts)
          .sort(([,a], [,b]) => b - a) // Sort by frequency
          .slice(0, 50) // Top 50 skills
          .map(([skill]) => skill)

        setLocationOptions(uniqueLocations)
        setSkillOptions(uniqueSkills)
      } catch (error) {
        console.error('Error fetching filter options:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchFilterOptions()
  }, [])

  return {
    locationOptions,
    skillOptions,
    loading
  }
}

// Hook for search suggestions
export const useSearchSuggestions = (query: string) => {
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  const debouncedGetSuggestions = useCallback(
    debounce(async (searchQuery: string) => {
      if (!searchQuery.trim() || searchQuery.length < 2) {
        setSuggestions([])
        return
      }

      setLoading(true)
      
      try {
        // Get suggestions from profiles
        const { data: profiles } = await supabase
          .from('profiles')
          .select('first_name, last_name, skills, location')
          .or(`
            first_name.ilike.%${searchQuery}%,
            last_name.ilike.%${searchQuery}%,
            location.ilike.%${searchQuery}%
          `)
          .limit(5)

        // Get skill suggestions
        const { data: skillData } = await supabase
          .from('skill_suggestions')
          .select('skill_name')
          .ilike('skill_name', `%${searchQuery}%`)
          .order('popularity_score', { ascending: false })
          .limit(5)

        const nameSuggestions = profiles?.map(p => `${p.first_name} ${p.last_name}`) || []
        const locationSuggestions = profiles?.map(p => p.location).filter(Boolean) || []
        const skillSuggestions = skillData?.map(s => s.skill_name) || []

        const allSuggestions = [
          ...new Set([
            ...nameSuggestions,
            ...locationSuggestions,
            ...skillSuggestions
          ])
        ].slice(0, 8)

        setSuggestions(allSuggestions)
      } catch (error) {
        console.error('Error fetching suggestions:', error)
        setSuggestions([])
      } finally {
        setLoading(false)
      }
    }, 200),
    []
  )

  useEffect(() => {
    debouncedGetSuggestions(query)
  }, [query, debouncedGetSuggestions])

  return {
    suggestions,
    loading
  }
}