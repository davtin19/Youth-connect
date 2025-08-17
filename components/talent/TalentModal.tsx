'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  XMarkIcon,
  MapPinIcon,
  StarIcon,
  BriefcaseIcon,
  ChatBubbleLeftIcon,
  BookmarkIcon,
  CalendarIcon,
  ClockIcon,
  CurrencyDollarIcon,
  LinkIcon,
  EyeIcon,
  CodeBracketIcon,
  PhotoIcon,
  PlayIcon,
  CheckBadgeIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'
import { BookmarkIcon as BookmarkSolidIcon } from '@heroicons/react/24/solid'
import Modal from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { MinorProtection } from '@/hooks/useAuth'
import { formatDate, formatTimeAgo } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface TalentModalProps {
  profile: any
  isOpen: boolean
  onClose: () => void
  onBookmark: (profileId: string) => Promise<void>
  onContact: (profile: any) => void
  isBookmarked?: boolean
}

export default function TalentModal({
  profile,
  isOpen,
  onClose,
  onBookmark,
  onContact,
  isBookmarked = false
}: TalentModalProps) {
  const [bookmarked, setBookmarked] = useState(isBookmarked)
  const [isBookmarkLoading, setIsBookmarkLoading] = useState(false)
  const [selectedProjectImage, setSelectedProjectImage] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'overview' | 'projects' | 'references'>('overview')

  useEffect(() => {
    setBookmarked(isBookmarked)
  }, [isBookmarked])

  if (!profile) return null

  const age = profile.date_of_birth ? MinorProtection.calculateAge(profile.date_of_birth) : null
  const isMinor = age !== null && age < 18
  const visibilitySettings = profile.date_of_birth 
    ? MinorProtection.getProfileVisibilitySettings(profile.date_of_birth)
    : { showProtectedBadge: false }

  const handleBookmark = async () => {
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

  const handleContact = () => {
    onContact(profile)
    onClose()
  }

  const ProjectCard = ({ project }: { project: any }) => (
    <Card className="overflow-hidden">
      <CardContent padding="none">
        {/* Project Image/Video */}
        {project.images && project.images.length > 0 && (
          <div className="relative h-48 bg-gray-100">
            <img
              src={project.images[0]}
              alt={project.title}
              className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform duration-300"
              onClick={() => setSelectedProjectImage(project.images[0])}
            />
            {project.video_url && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 bg-black/50 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <PlayIcon className="w-6 h-6 text-white ml-0.5" />
                </div>
              </div>
            )}
            {project.is_featured && (
              <div className="absolute top-3 left-3">
                <span className="px-2 py-1 bg-yellow-400 text-yellow-900 text-xs font-medium rounded-full">
                  Featured
                </span>
              </div>
            )}
          </div>
        )}
        
        <div className="p-4">
          <div className="flex items-start justify-between mb-2">
            <h4 className="font-semibold text-gray-900 text-lg">{project.title}</h4>
            <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full capitalize">
              {project.project_type}
            </span>
          </div>
          
          {project.description && (
            <p className="text-gray-600 text-sm mb-3 line-clamp-2">
              {project.description}
            </p>
          )}
          
          {/* Technologies */}
          {project.technologies && project.technologies.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {project.technologies.slice(0, 6).map((tech: string, index: number) => (
                <span
                  key={index}
                  className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-md font-medium"
                >
                  {tech}
                </span>
              ))}
              {project.technologies.length > 6 && (
                <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-md">
                  +{project.technologies.length - 6}
                </span>
              )}
            </div>
          )}
          
          {/* Project Links */}
          <div className="flex items-center space-x-3 text-sm">
            {project.project_url && (
              <a
                href={project.project_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center text-primary-600 hover:text-primary-700"
              >
                <LinkIcon className="w-4 h-4 mr-1" />
                Live Demo
              </a>
            )}
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center text-gray-600 hover:text-gray-700"
              >
                <CodeBracketIcon className="w-4 h-4 mr-1" />
                Code
              </a>
            )}
          </div>
          
          {/* Project Dates */}
          {(project.start_date || project.end_date) && (
            <div className="mt-3 pt-3 border-t border-gray-100">
              <div className="flex items-center text-xs text-gray-500">
                <CalendarIcon className="w-4 h-4 mr-1" />
                {project.start_date && (
                  <span>{formatDate(project.start_date)}</span>
                )}
                {project.start_date && project.end_date && <span className="mx-1">-</span>}
                {project.end_date && (
                  <span>{formatDate(project.end_date)}</span>
                )}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )

  const ReferenceCard = ({ reference }: { reference: any }) => (
    <Card>
      <CardContent>
        <div className="flex items-start space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center">
            <span className="text-sm font-semibold text-gray-600">
              {reference.reference_name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
            </span>
          </div>
          
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <h4 className="font-semibold text-gray-900">{reference.reference_name}</h4>
              {reference.is_verified && (
                <CheckBadgeIcon className="w-5 h-5 text-green-500" />
              )}
            </div>
            
            {reference.reference_title && (
              <p className="text-sm text-gray-600">{reference.reference_title}</p>
            )}
            
            {reference.company_organization && (
              <p className="text-sm text-gray-500">{reference.company_organization}</p>
            )}
            
            <p className="text-xs text-gray-500 capitalize mt-1">
              {reference.relationship}
            </p>
            
            {reference.reference_text && (
              <blockquote className="mt-3 p-3 bg-gray-50 border-l-4 border-primary-200 text-sm text-gray-700 italic">
                "{reference.reference_text}"
              </blockquote>
            )}
            
            {reference.skills_endorsed && reference.skills_endorsed.length > 0 && (
              <div className="mt-3">
                <p className="text-xs text-gray-500 mb-1">Skills endorsed:</p>
                <div className="flex flex-wrap gap-1">
                  {reference.skills_endorsed.map((skill: string, index: number) => (
                    <span
                      key={index}
                      className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded-md"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        size="xl"
        showCloseButton={false}
      >
        <div className="max-h-[85vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
            <div className="flex items-center space-x-4">
              <div className="relative">
                {profile.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={`${profile.first_name} ${profile.last_name}`}
                    className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-sm"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold text-xl">
                    {profile.first_name?.[0]}{profile.last_name?.[0]}
                  </div>
                )}
              </div>
              
              <div>
                <div className="flex items-center space-x-2">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {profile.first_name} {profile.last_name}
                  </h2>
                  {visibilitySettings.showProtectedBadge && (
                    <span className="px-3 py-1 text-sm bg-blue-100 text-blue-800 rounded-full font-medium flex items-center">
                      <ExclamationTriangleIcon className="w-4 h-4 mr-1" />
                      Protected Profile
                    </span>
                  )}
                </div>
                
                <div className="flex items-center text-gray-600 mt-1">
                  <MapPinIcon className="w-5 h-5 mr-1" />
                  <span>{profile.location || 'Location not specified'}</span>
                  {profile.is_remote_ready && (
                    <span className="ml-3 px-2 py-1 text-sm bg-green-100 text-green-800 rounded-full">
                      Remote Available
                    </span>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                onClick={handleBookmark}
                loading={isBookmarkLoading}
                leftIcon={bookmarked ? <BookmarkSolidIcon className="w-4 h-4" /> : <BookmarkIcon className="w-4 h-4" />}
              >
                {bookmarked ? 'Bookmarked' : 'Bookmark'}
              </Button>
              
              <Button
                onClick={handleContact}
                disabled={isMinor}
                leftIcon={<ChatBubbleLeftIcon className="w-4 h-4" />}
              >
                {isMinor ? 'Contact Restricted' : 'Contact'}
              </Button>
              
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="border-b border-gray-200 px-6">
            <nav className="flex space-x-8">
              {[
                { key: 'overview', label: 'Overview' },
                { key: 'projects', label: `Projects (${profile.projects?.length || 0})` },
                { key: 'references', label: `References (${profile.references?.length || 0})` }
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as any)}
                  className={cn(
                    "py-4 px-1 border-b-2 font-medium text-sm transition-colors",
                    activeTab === tab.key
                      ? "border-primary-500 text-primary-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Content */}
          <div className="px-6 py-6">
            <AnimatePresence mode="wait">
              {activeTab === 'overview' && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  {/* Bio Section */}
                  {profile.bio && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">About</h3>
                      <p className="text-gray-700 leading-relaxed">{profile.bio}</p>
                    </div>
                  )}

                  {/* Skills Section */}
                  {profile.skills && profile.skills.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">Skills</h3>
                      <div className="flex flex-wrap gap-2">
                        {profile.skills.map((skill: string, index: number) => (
                          <span
                            key={index}
                            className="px-3 py-2 text-sm bg-purple-100 text-purple-700 rounded-lg font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Experience & Availability */}
                  <div className="grid md:grid-cols-3 gap-6">
                    {profile.experience_level && (
                      <Card>
                        <CardContent className="text-center">
                          <StarIcon className="w-8 h-8 text-primary-500 mx-auto mb-2" />
                          <h4 className="font-medium text-gray-900 mb-1">Experience Level</h4>
                          <span className="capitalize text-primary-600 font-medium">
                            {profile.experience_level}
                          </span>
                        </CardContent>
                      </Card>
                    )}
                    
                    {profile.availability && (
                      <Card>
                        <CardContent className="text-center">
                          <ClockIcon className="w-8 h-8 text-primary-500 mx-auto mb-2" />
                          <h4 className="font-medium text-gray-900 mb-1">Availability</h4>
                          <span className="capitalize text-primary-600 font-medium">
                            {profile.availability.replace('_', ' ')}
                          </span>
                        </CardContent>
                      </Card>
                    )}
                    
                    {(profile.hourly_rate_min || profile.hourly_rate_max) && (
                      <Card>
                        <CardContent className="text-center">
                          <CurrencyDollarIcon className="w-8 h-8 text-primary-500 mx-auto mb-2" />
                          <h4 className="font-medium text-gray-900 mb-1">Rate Range</h4>
                          <span className="text-primary-600 font-medium">
                            ${profile.hourly_rate_min}-${profile.hourly_rate_max} CAD/hr
                          </span>
                        </CardContent>
                      </Card>
                    )}
                  </div>

                  {/* Links Section */}
                  {(profile.linkedin_url || profile.github_url || profile.portfolio_url || profile.website_url) && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Links & Portfolio</h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        {profile.linkedin_url && (
                          <a
                            href={profile.linkedin_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center space-x-3 p-4 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                          >
                            <span className="text-2xl">💼</span>
                            <span className="font-medium">LinkedIn Profile</span>
                          </a>
                        )}
                        
                        {profile.github_url && (
                          <a
                            href={profile.github_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center space-x-3 p-4 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
                          >
                            <CodeBracketIcon className="w-6 h-6" />
                            <span className="font-medium">GitHub Profile</span>
                          </a>
                        )}
                        
                        {profile.portfolio_url && (
                          <a
                            href={profile.portfolio_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center space-x-3 p-4 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors"
                          >
                            <LinkIcon className="w-6 h-6" />
                            <span className="font-medium">Portfolio Website</span>
                          </a>
                        )}
                        
                        {profile.website_url && (
                          <a
                            href={profile.website_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center space-x-3 p-4 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors"
                          >
                            <LinkIcon className="w-6 h-6" />
                            <span className="font-medium">Personal Website</span>
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'projects' && (
                <motion.div
                  key="projects"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  {profile.projects && profile.projects.length > 0 ? (
                    <div className="grid md:grid-cols-2 gap-6">
                      {profile.projects.map((project: any) => (
                        <ProjectCard key={project.id} project={project} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <BriefcaseIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">No projects available</p>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'references' && (
                <motion.div
                  key="references"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  {profile.references && profile.references.length > 0 ? (
                    <div className="space-y-6">
                      {profile.references.map((reference: any) => (
                        <ReferenceCard key={reference.id} reference={reference} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <CheckBadgeIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">No references available</p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </Modal>

      {/* Image Preview Modal */}
      <AnimatePresence>
        {selectedProjectImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedProjectImage(null)}
          >
            <motion.img
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              src={selectedProjectImage}
              alt="Project preview"
              className="max-w-full max-h-full object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
            <button
              onClick={() => setSelectedProjectImage(null)}
              className="absolute top-4 right-4 p-2 text-white/80 hover:text-white rounded-full hover:bg-white/20 transition-colors"
            >
              <XMarkIcon className="w-8 h-8" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}