'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  MapPinIcon,
  BookmarkIcon,
  StarIcon,
  BriefcaseIcon,
  ChatBubbleLeftIcon,
  EyeIcon,
  CalendarIcon,
  GlobeAltIcon
} from '@heroicons/react/24/outline'
import { BookmarkIcon as BookmarkSolidIcon } from '@heroicons/react/24/solid'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { MinorProtection } from '@/hooks/useAuth'
import { formatTimeAgo, generateAvatar } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface TalentCardProps {
  profile: any
  onViewDetails: (profile: any) => void
  onBookmark: (profileId: string) => Promise<void>
  onContact: (profile: any) => void
  isBookmarked?: boolean
  className?: string
}

export default function TalentCard({
  profile,
  onViewDetails,
  onBookmark,
  onContact,
  isBookmarked = false,
  className
}: TalentCardProps) {
  const [isBookmarkLoading, setIsBookmarkLoading] = useState(false)
  const [bookmarked, setBookmarked] = useState(isBookmarked)
  const [imageLoaded, setImageLoaded] = useState(false)

  const age = profile.date_of_birth ? MinorProtection.calculateAge(profile.date_of_birth) : null
  const isMinor = age !== null && age < 18
  const recentlyActive = profile.users?.last_active && 
    new Date().getTime() - new Date(profile.users.last_active).getTime() < 7 * 24 * 60 * 60 * 1000

  const handleBookmark = async (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsBookmarkLoading(true)
    
    try {
      await onBookmark(profile.id)
      setBookmarked(!bookmarked)
    } catch (error) {
      console.error('Error bookmarking profile:', error)
    } finally {
      setIsBookmarkLoading(false)
    }
  }

  const handleContact = (e: React.MouseEvent) => {
    e.stopPropagation()
    onContact(profile)
  }

  const handleViewDetails = () => {
    onViewDetails(profile)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={className}
    >
      <Card 
        hover
        className="h-full cursor-pointer group overflow-hidden"
        onClick={handleViewDetails}
      >
        {/* Header with Avatar and Status */}
        <div className="relative p-6 pb-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative">
                {profile.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={`${profile.first_name} ${profile.last_name}`}
                    className={cn(
                      "w-16 h-16 rounded-full object-cover border-2 border-white shadow-sm transition-opacity duration-300",
                      imageLoaded ? 'opacity-100' : 'opacity-0'
                    )}
                    onLoad={() => setImageLoaded(true)}
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold text-xl">
                    {profile.first_name?.[0]}{profile.last_name?.[0]}
                  </div>
                )}
                
                {!imageLoaded && profile.avatar_url && (
                  <div className="absolute inset-0 w-16 h-16 rounded-full bg-gray-200 animate-pulse" />
                )}
                
                {recentlyActive && (
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-400 rounded-full border-2 border-white shadow-sm">
                    <div className="w-full h-full bg-green-400 rounded-full animate-pulse" />
                  </div>
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <h3 className="font-semibold text-gray-900 truncate text-lg">
                    {profile.first_name} {profile.last_name}
                  </h3>
                  {isMinor && (
                    <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full font-medium">
                      Protected
                    </span>
                  )}
                </div>
                
                <div className="flex items-center text-sm text-gray-600 mt-1">
                  <MapPinIcon className="w-4 h-4 mr-1 flex-shrink-0" />
                  <span className="truncate">{profile.location || 'Location not specified'}</span>
                  {profile.is_remote_ready && (
                    <span className="ml-2 px-2 py-0.5 text-xs bg-green-100 text-green-800 rounded-full">
                      Remote OK
                    </span>
                  )}
                </div>
                
                {age && (
                  <div className="flex items-center text-sm text-gray-500 mt-1">
                    <CalendarIcon className="w-4 h-4 mr-1" />
                    <span>{age} years old</span>
                  </div>
                )}
              </div>
            </div>

            <motion.button
              onClick={handleBookmark}
              disabled={isBookmarkLoading}
              className={cn(
                "p-2 rounded-full transition-all duration-200",
                bookmarked 
                  ? 'bg-primary-100 text-primary-600 hover:bg-primary-200' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {isBookmarkLoading ? (
                <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : bookmarked ? (
                <BookmarkSolidIcon className="w-5 h-5" />
              ) : (
                <BookmarkIcon className="w-5 h-5" />
              )}
            </motion.button>
          </div>
        </div>

        {/* Experience and Availability */}
        <div className="px-6 pb-4">
          <div className="flex items-center space-x-4 text-sm">
            {profile.experience_level && (
              <div className="flex items-center text-gray-600">
                <StarIcon className="w-4 h-4 mr-1" />
                <span className="capitalize">{profile.experience_level}</span>
              </div>
            )}
            {profile.availability && (
              <div className="flex items-center text-gray-600">
                <BriefcaseIcon className="w-4 h-4 mr-1" />
                <span className="capitalize">{profile.availability.replace('_', ' ')}</span>
              </div>
            )}
          </div>
        </div>

        {/* Skills Preview */}
        {profile.skills && profile.skills.length > 0 && (
          <div className="px-6 pb-4">
            <div className="flex flex-wrap gap-2">
              {profile.skills.slice(0, 4).map((skill: string, index: number) => (
                <span
                  key={index}
                  className="px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded-full font-medium"
                >
                  {skill}
                </span>
              ))}
              {profile.skills.length > 4 && (
                <span className="px-3 py-1 text-sm bg-gray-100 text-gray-600 rounded-full font-medium">
                  +{profile.skills.length - 4} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Bio Preview */}
        {profile.bio && (
          <div className="px-6 pb-4">
            <p className="text-gray-700 text-sm leading-relaxed line-clamp-2">
              {profile.bio}
            </p>
          </div>
        )}

        {/* Projects Preview */}
        {profile.projects && profile.projects.length > 0 && (
          <div className="px-6 pb-4">
            <div className="flex space-x-2 overflow-x-auto pb-2">
              {profile.projects.slice(0, 3).map((project: any) => (
                <div key={project.id} className="flex-shrink-0">
                  {project.images && project.images[0] ? (
                    <img
                      src={project.images[0]}
                      alt={project.title}
                      className="w-16 h-16 rounded-lg object-cover border border-gray-200"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                      <BriefcaseIcon className="w-6 h-6 text-gray-400" />
                    </div>
                  )}
                </div>
              ))}
              {profile.projects.length > 3 && (
                <div className="flex-shrink-0 w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center">
                  <span className="text-xs text-gray-600 font-medium">
                    +{profile.projects.length - 3}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Links Preview */}
        {(profile.portfolio_url || profile.github_url || profile.linkedin_url) && (
          <div className="px-6 pb-4">
            <div className="flex items-center space-x-3">
              {profile.portfolio_url && (
                <div className="flex items-center text-xs text-gray-500">
                  <GlobeAltIcon className="w-4 h-4 mr-1" />
                  Portfolio
                </div>
              )}
              {profile.github_url && (
                <div className="flex items-center text-xs text-gray-500">
                  <span className="w-4 h-4 mr-1">⚡</span>
                  GitHub
                </div>
              )}
              {profile.linkedin_url && (
                <div className="flex items-center text-xs text-gray-500">
                  <span className="w-4 h-4 mr-1">💼</span>
                  LinkedIn
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 mt-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <span className="flex items-center space-x-1">
                <BriefcaseIcon className="w-4 h-4" />
                <span>{profile.projects?.length || 0} Projects</span>
              </span>
              {profile.users?.created_at && (
                <span className="flex items-center space-x-1">
                  <EyeIcon className="w-4 h-4" />
                  <span>Joined {formatTimeAgo(profile.users.created_at)}</span>
                </span>
              )}
            </div>

            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleViewDetails}
                className="opacity-0 group-hover:opacity-100 transition-opacity duration-200"
              >
                View Profile
              </Button>
              <Button
                size="sm"
                onClick={handleContact}
                disabled={isMinor}
                className="opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                leftIcon={<ChatBubbleLeftIcon className="w-4 h-4" />}
              >
                {isMinor ? 'Protected' : 'Contact'}
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  )
}