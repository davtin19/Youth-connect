'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  EyeIcon,
  ChartBarIcon,
  UserGroupIcon,
  StarIcon,
  PlusIcon,
  TrophyIcon,
  ClockIcon,
  CheckCircleIcon,
  BriefcaseIcon,
  ChatBubbleLeftIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { calculateProfileCompletion, formatTimeAgo } from '@/lib/utils'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

interface DashboardStats {
  profileViews: number
  projectViews: number
  connections: number
  profileScore: number
}

interface RecentActivity {
  id: string
  type: string
  data: any
  created_at: string
}

export default function YouthDashboard() {
  const { profile, updateProfile } = useAuth()
  const [stats, setStats] = useState<DashboardStats>({
    profileViews: 0,
    projectViews: 0,
    connections: 0,
    profileScore: 0
  })
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [loading, setLoading] = useState(true)
  const [projects, setProjects] = useState<any[]>([])

  useEffect(() => {
    if (profile) {
      fetchDashboardData()
    }
  }, [profile])

  const fetchDashboardData = async () => {
    if (!profile) return
    
    try {
      // Fetch profile views analytics
      const { data: profileViewsData } = await supabase
        .from('platform_analytics')
        .select('*')
        .eq('event_type', 'profile_view')
        .eq('event_data->>viewed_profile_id', profile.id)

      // Fetch user's projects
      const { data: projectsData } = await supabase
        .from('projects')
        .select('*')
        .eq('user_id', profile.id)
        .order('created_at', { ascending: false })

      // Fetch recent activity
      const { data: activityData } = await supabase
        .from('platform_analytics')
        .select('*')
        .eq('user_id', profile.id)
        .order('created_at', { ascending: false })
        .limit(10)

      const profileCompletion = calculateProfileCompletion(profile)
      
      setStats({
        profileViews: profileViewsData?.length || 0,
        projectViews: projectsData?.reduce((sum, p) => sum + (p.view_count || 0), 0) || 0,
        connections: 0, // TODO: Implement connections tracking
        profileScore: profileCompletion.percentage
      })

      setProjects(projectsData || [])
      setRecentActivity(activityData || [])
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <LoadingSpinner />
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Profile Not Found</h2>
          <p className="text-gray-600">Please complete your profile setup.</p>
        </div>
      </div>
    )
  }

  const profileCompletion = calculateProfileCompletion(profile)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {profile.first_name}! 👋
        </h1>
        <p className="text-gray-600 mt-2">
          Here's what's happening with your YouthConnect profile
        </p>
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
              <EyeIcon className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Profile Views</p>
              <p className="text-2xl font-bold text-gray-900">{stats.profileViews}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100">
              <ChartBarIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Project Views</p>
              <p className="text-2xl font-bold text-gray-900">{stats.projectViews}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center">
            <div className="p-3 rounded-full bg-green-100">
              <UserGroupIcon className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Connections</p>
              <p className="text-2xl font-bold text-gray-900">{stats.connections}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center">
            <div className="p-3 rounded-full bg-yellow-100">
              <StarIcon className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Profile Score</p>
              <p className="text-2xl font-bold text-gray-900">{stats.profileScore}%</p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Profile Completion */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Profile Completion</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-medium text-gray-700">Progress</span>
                  <span className="text-2xl font-bold text-purple-600">
                    {profileCompletion.percentage}%
                  </span>
                </div>
                
                <div className="w-full bg-gray-200 rounded-full h-3 mb-6">
                  <motion.div
                    className="bg-gradient-to-r from-purple-600 to-purple-700 h-3 rounded-full"
                    style={{ width: `${profileCompletion.percentage}%` }}
                    initial={{ width: 0 }}
                    animate={{ width: `${profileCompletion.percentage}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                  />
                </div>
                
                {profileCompletion.missing.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-gray-900">
                      Complete your profile:
                    </h4>
                    {profileCompletion.missing.slice(0, 3).map((item, index) => (
                      <div 
                        key={index} 
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-2 h-2 bg-yellow-400 rounded-full" />
                          <span className="text-sm text-gray-700">{item.label}</span>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            // Navigate to profile edit with specific section
                            window.location.href = `/profile/edit?section=${item.action}`
                          }}
                        >
                          Complete
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent Projects */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Your Projects</CardTitle>
                  <Button
                    size="sm"
                    onClick={() => window.location.href = '/projects/new'}
                    leftIcon={<PlusIcon className="w-4 h-4" />}
                  >
                    Add Project
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {projects.length > 0 ? (
                  <div className="space-y-4">
                    {projects.slice(0, 3).map((project) => (
                      <div 
                        key={project.id}
                        className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                        onClick={() => window.location.href = `/projects/${project.id}`}
                      >
                        {project.images && project.images[0] ? (
                          <img
                            src={project.images[0]}
                            alt={project.title}
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                            <BriefcaseIcon className="w-6 h-6 text-gray-400" />
                          </div>
                        )}
                        
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-gray-900 truncate">
                            {project.title}
                          </h4>
                          <p className="text-sm text-gray-500">
                            {project.view_count || 0} views • {formatTimeAgo(project.created_at)}
                          </p>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {project.is_featured && (
                            <TrophyIcon className="w-4 h-4 text-yellow-500" />
                          )}
                          <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full capitalize">
                            {project.project_type}
                          </span>
                        </div>
                      </div>
                    ))}
                    
                    {projects.length > 3 && (
                      <div className="text-center pt-4">
                        <Button
                          variant="outline"
                          onClick={() => window.location.href = '/projects'}
                        >
                          View All Projects ({projects.length})
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <BriefcaseIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h4 className="text-lg font-medium text-gray-900 mb-2">
                      No projects yet
                    </h4>
                    <p className="text-gray-500 mb-4">
                      Showcase your work by adding your first project
                    </p>
                    <Button
                      onClick={() => window.location.href = '/projects/new'}
                      leftIcon={<PlusIcon className="w-4 h-4" />}
                    >
                      Add Your First Project
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Opportunities */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Opportunities for You</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Mock opportunities based on skills */}
                  <div className="p-4 border border-blue-200 bg-blue-50 rounded-lg">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium text-blue-900">
                          Frontend Developer Internship
                        </h4>
                        <p className="text-sm text-blue-700 mt-1">
                          TechCorp • Toronto, ON • Remote Available
                        </p>
                        <div className="flex items-center space-x-2 mt-2">
                          {profile.skills?.slice(0, 3).map((skill: string, index: number) => (
                            <span
                              key={index}
                              className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        View Details
                      </Button>
                    </div>
                  </div>

                  <div className="p-4 border border-green-200 bg-green-50 rounded-lg">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium text-green-900">
                          Summer Programming Workshop
                        </h4>
                        <p className="text-sm text-green-700 mt-1">
                          University of Toronto • Free Event
                        </p>
                        <p className="text-xs text-green-600 mt-1">
                          Perfect match for your experience level
                        </p>
                      </div>
                      <Button size="sm" variant="outline">
                        Learn More
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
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
                    onClick={() => window.location.href = '/profile/edit'}
                    leftIcon={<StarIcon className="w-4 h-4" />}
                  >
                    Edit Profile
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => window.location.href = '/projects/new'}
                    leftIcon={<PlusIcon className="w-4 h-4" />}
                  >
                    Add Project
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => window.location.href = '/references/request'}
                    leftIcon={<CheckCircleIcon className="w-4 h-4" />}
                  >
                    Request Reference
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => window.location.href = '/talent'}
                    leftIcon={<UserGroupIcon className="w-4 h-4" />}
                  >
                    Browse Network
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                {recentActivity.length > 0 ? (
                  <div className="space-y-3">
                    {recentActivity.slice(0, 5).map((activity) => (
                      <div key={activity.id} className="flex items-center space-x-3 text-sm">
                        <div className="w-2 h-2 bg-blue-500 rounded-full" />
                        <div className="flex-1">
                          <p className="text-gray-600">
                            {activity.type === 'profile_update' && 'Updated profile'}
                            {activity.type === 'project_created' && 'Added new project'}
                            {activity.type === 'profile_view' && 'Profile was viewed'}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatTimeAgo(activity.created_at)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <ClockIcon className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">No recent activity</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Tips & Resources */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Tips & Resources</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                    <h4 className="text-sm font-medium text-purple-900 mb-1">
                      💡 Profile Tip
                    </h4>
                    <p className="text-xs text-purple-700">
                      Complete profiles get 3x more views. Add a professional bio and showcase your projects!
                    </p>
                  </div>
                  
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="text-sm font-medium text-blue-900 mb-1">
                      🎯 Skill Building
                    </h4>
                    <p className="text-xs text-blue-700">
                      Check out our recommended courses and workshops to level up your skills.
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-2 text-xs"
                      onClick={() => window.location.href = '/resources'}
                    >
                      Explore Resources
                    </Button>
                  </div>
                  
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <h4 className="text-sm font-medium text-green-900 mb-1">
                      🛡️ Safety First
                    </h4>
                    <p className="text-xs text-green-700">
                      Always verify opportunities and never share personal information outside the platform.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  )
}