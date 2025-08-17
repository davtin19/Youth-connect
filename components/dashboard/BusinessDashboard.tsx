'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  MagnifyingGlassIcon,
  BookmarkIcon,
  UserGroupIcon,
  ChartBarIcon,
  EyeIcon,
  PlusIcon,
  FilterIcon,
  StarIcon,
  MapPinIcon,
  ClockIcon,
  BriefcaseIcon,
  AcademicCapIcon,
  TrophyIcon
} from '@heroicons/react/24/outline'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import SearchBar from '@/components/search/SearchBar'
import FilterPanel from '@/components/search/FilterPanel'
import TalentCard from '@/components/talent/TalentCard'
import TalentModal from '@/components/talent/TalentModal'
import { useAuth } from '@/hooks/useAuth'
import { useSearch } from '@/hooks/useSearch'
import { supabase } from '@/lib/supabase'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { formatTimeAgo } from '@/lib/utils'

interface BusinessStats {
  savedTalent: number
  profileViews: number
  contactsInitiated: number
  talentMatches: number
}

export default function BusinessDashboard() {
  const { profile } = useAuth()
  const {
    searchTerm,
    setSearchTerm,
    filters,
    updateFilters,
    results,
    loading: searchLoading,
    totalCount
  } = useSearch()

  const [stats, setStats] = useState<BusinessStats>({
    savedTalent: 0,
    profileViews: 0,
    contactsInitiated: 0,
    talentMatches: 0
  })
  const [savedTalent, setSavedTalent] = useState<any[]>([])
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const [selectedTalent, setSelectedTalent] = useState<any>(null)
  const [showTalentModal, setShowTalentModal] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (profile) {
      fetchDashboardData()
    }
  }, [profile])

  const fetchDashboardData = async () => {
    if (!profile) return
    
    try {
      // Fetch bookmarked talent
      const { data: bookmarksData } = await supabase
        .from('bookmarks')
        .select(`
          *,
          profiles!bookmarked_user_id(
            *,
            users!inner(email, role, created_at),
            projects(id, title, technologies, images, is_featured)
          )
        `)
        .eq('user_id', profile.id)
        .order('created_at', { ascending: false })

      // Fetch business analytics
      const { data: analyticsData } = await supabase
        .from('platform_analytics')
        .select('*')
        .eq('user_id', profile.id)

      // Process stats
      const profileViewEvents = analyticsData?.filter(a => a.event_type === 'profile_view') || []
      const searchEvents = analyticsData?.filter(a => a.event_type === 'search') || []
      
      setStats({
        savedTalent: bookmarksData?.length || 0,
        profileViews: profileViewEvents.length,
        contactsInitiated: 0, // TODO: Implement contact tracking
        talentMatches: results.length
      })

      setSavedTalent(bookmarksData?.map(b => b.profiles) || [])
      
      // Extract recent searches
      const searches = searchEvents
        .map(e => e.event_data?.query)
        .filter(Boolean)
        .slice(0, 5)
      setRecentSearches(searches)

    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleBookmark = async (profileId: string) => {
    if (!profile) return

    try {
      // Check if already bookmarked
      const { data: existing } = await supabase
        .from('bookmarks')
        .select('id')
        .eq('user_id', profile.id)
        .eq('bookmarked_user_id', profileId)
        .single()

      if (existing) {
        // Remove bookmark
        await supabase
          .from('bookmarks')
          .delete()
          .eq('id', existing.id)
      } else {
        // Add bookmark
        await supabase
          .from('bookmarks')
          .insert({
            user_id: profile.id,
            bookmarked_user_id: profileId
          })
      }

      // Refresh data
      fetchDashboardData()
    } catch (error) {
      console.error('Error handling bookmark:', error)
    }
  }

  const handleContact = (talentProfile: any) => {
    // TODO: Implement contact functionality
    console.log('Contacting talent:', talentProfile)
  }

  const handleViewTalentDetails = (talentProfile: any) => {
    setSelectedTalent(talentProfile)
    setShowTalentModal(true)

    // Track profile view
    if (profile) {
      supabase
        .from('platform_analytics')
        .insert({
          user_id: profile.id,
          event_type: 'profile_view',
          event_data: {
            viewed_profile_id: talentProfile.id,
            source: 'business_dashboard'
          }
        })
    }
  }

  const handleSearch = (query: string) => {
    setSearchTerm(query)
    
    // Track search
    if (profile) {
      supabase
        .from('platform_analytics')
        .insert({
          user_id: profile.id,
          event_type: 'search',
          event_data: {
            query: query,
            filters: filters,
            source: 'business_dashboard'
          }
        })
    }
  }

  if (loading) {
    return <LoadingSpinner />
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center mb-8"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Talent Discovery Dashboard
          </h1>
          <p className="text-gray-600 mt-2">
            Find and connect with Canada's top young talent
          </p>
        </div>
        <div className="flex space-x-3">
          <Button
            variant="outline"
            onClick={() => window.location.href = '/opportunities/create'}
            leftIcon={<PlusIcon className="w-4 h-4" />}
          >
            Post Opportunity
          </Button>
          <Button
            onClick={() => window.location.href = '/talent/advanced-search'}
            leftIcon={<FilterIcon className="w-4 h-4" />}
          >
            Advanced Search
          </Button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
      >
        <Card>
          <CardContent className="flex items-center">
            <div className="p-3 rounded-full bg-purple-100">
              <BookmarkIcon className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Saved Talent</p>
              <p className="text-2xl font-bold text-gray-900">{stats.savedTalent}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100">
              <EyeIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Profile Views</p>
              <p className="text-2xl font-bold text-gray-900">{stats.profileViews}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center">
            <div className="p-3 rounded-full bg-green-100">
              <UserGroupIcon className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Contacts Made</p>
              <p className="text-2xl font-bold text-gray-900">{stats.contactsInitiated}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center">
            <div className="p-3 rounded-full bg-yellow-100">
              <ChartBarIcon className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Search Results</p>
              <p className="text-2xl font-bold text-gray-900">{totalCount}</p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Quick Search */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mb-8"
      >
        <Card>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <SearchBar
                    value={searchTerm}
                    onChange={setSearchTerm}
                    onSearch={handleSearch}
                    placeholder="Search for talent by skills, location, or name..."
                    recentSearches={recentSearches}
                  />
                </div>
                <FilterPanel
                  filters={filters}
                  onFiltersChange={updateFilters}
                  totalResults={totalCount}
                />
              </div>

              {/* Quick Filter Tags */}
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Frontend Developers', skills: ['React', 'JavaScript'] },
                  { label: 'UI/UX Designers', skills: ['Figma', 'UI/UX Design'] },
                  { label: 'Data Scientists', skills: ['Python', 'Machine Learning'] },
                  { label: 'Remote Ready', isRemote: true },
                  { label: 'Toronto Area', location: 'Toronto' },
                  { label: 'Available Now', availability: 'full_time' }
                ].map((tag, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (tag.skills) updateFilters({ skills: tag.skills })
                      if (tag.isRemote) updateFilters({ isRemote: true })
                      if (tag.location) updateFilters({ location: tag.location })
                      if (tag.availability) updateFilters({ availability: tag.availability })
                    }}
                    className="text-xs"
                  >
                    {tag.label}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Search Results */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>
                    {searchTerm ? `Search Results for "${searchTerm}"` : 'Recommended Talent'}
                  </CardTitle>
                  <span className="text-sm text-gray-500">
                    {totalCount} results
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                {searchLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <LoadingSpinner />
                  </div>
                ) : results.length > 0 ? (
                  <div className="grid md:grid-cols-2 gap-6">
                    {results.slice(0, 6).map((talent) => (
                      <TalentCard
                        key={talent.id}
                        profile={talent}
                        onViewDetails={handleViewTalentDetails}
                        onBookmark={handleBookmark}
                        onContact={handleContact}
                        isBookmarked={savedTalent.some(s => s.id === talent.id)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <MagnifyingGlassIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      {searchTerm ? 'No results found' : 'Start your search'}
                    </h3>
                    <p className="text-gray-500">
                      {searchTerm 
                        ? 'Try adjusting your search criteria or filters'
                        : 'Use the search bar above to find talented youth'
                      }
                    </p>
                  </div>
                )}

                {results.length > 6 && (
                  <div className="mt-6 text-center">
                    <Button
                      variant="outline"
                      onClick={() => window.location.href = '/talent'}
                    >
                      View All Results ({totalCount})
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Saved Talent */}
          {savedTalent.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Your Saved Talent</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    {savedTalent.slice(0, 4).map((talent) => (
                      <TalentCard
                        key={talent.id}
                        profile={talent}
                        onViewDetails={handleViewTalentDetails}
                        onBookmark={handleBookmark}
                        onContact={handleContact}
                        isBookmarked={true}
                      />
                    ))}
                  </div>

                  {savedTalent.length > 4 && (
                    <div className="mt-6 text-center">
                      <Button
                        variant="outline"
                        onClick={() => window.location.href = '/bookmarks'}
                      >
                        View All Saved Talent ({savedTalent.length})
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Search Tips */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Search Tips</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                    <h4 className="text-sm font-medium text-purple-900 mb-1">
                      🎯 Be Specific
                    </h4>
                    <p className="text-xs text-purple-700">
                      Search for specific skills like "React developer" or "UI designer" for better matches.
                    </p>
                  </div>
                  
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="text-sm font-medium text-blue-900 mb-1">
                      📍 Location Matters
                    </h4>
                    <p className="text-xs text-blue-700">
                      Filter by city or look for remote-ready talent to expand your options.
                    </p>
                  </div>
                  
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <h4 className="text-sm font-medium text-green-900 mb-1">
                      ⭐ Experience Levels
                    </h4>
                    <p className="text-xs text-green-700">
                      Filter by experience level to find talent that matches your project needs.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Industry Insights */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Trending Skills</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { skill: 'React', growth: '+15%', color: 'blue' },
                    { skill: 'Python', growth: '+12%', color: 'green' },
                    { skill: 'UI/UX Design', growth: '+8%', color: 'purple' },
                    { skill: 'Social Media', growth: '+20%', color: 'pink' },
                    { skill: 'Data Analysis', growth: '+10%', color: 'yellow' }
                  ].map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-900">
                        {item.skill}
                      </span>
                      <span className={`text-xs font-medium text-${item.color}-600`}>
                        {item.growth}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => window.location.href = '/opportunities/create'}
                    leftIcon={<PlusIcon className="w-4 h-4" />}
                  >
                    Post New Opportunity
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => window.location.href = '/bookmarks'}
                    leftIcon={<BookmarkIcon className="w-4 h-4" />}
                  >
                    View Saved Talent
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => window.location.href = '/analytics'}
                    leftIcon={<ChartBarIcon className="w-4 h-4" />}
                  >
                    View Analytics
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => window.location.href = '/support'}
                    leftIcon={<UserGroupIcon className="w-4 h-4" />}
                  >
                    Contact Support
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>

      {/* Talent Detail Modal */}
      <TalentModal
        profile={selectedTalent}
        isOpen={showTalentModal}
        onClose={() => setShowTalentModal(false)}
        onBookmark={handleBookmark}
        onContact={handleContact}
        isBookmarked={selectedTalent ? savedTalent.some(s => s.id === selectedTalent.id) : false}
      />
    </div>
  )
}