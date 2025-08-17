'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  UserGroupIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  EyeIcon,
  ChatBubbleLeftIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  BellIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import Modal, { ConfirmModal } from '@/components/ui/Modal'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { formatTimeAgo, formatDate } from '@/lib/utils'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

interface GuardianRelationship {
  id: string
  guardian_id: string
  youth_id: string
  relationship_type: 'parent' | 'legal_guardian' | 'teacher'
  is_approved: boolean
  oversight_level: 'full' | 'limited' | 'notification_only'
  created_at: string
  youth_profile?: any
  guardian_profile?: any
}

interface ActivityLog {
  id: string
  event_type: string
  event_data: any
  created_at: string
}

interface GuardianOversightProps {
  youthId?: string
  guardianView?: boolean
}

export default function GuardianOversight({ 
  youthId,
  guardianView = false 
}: GuardianOversightProps) {
  const { user, profile } = useAuth()
  const [relationships, setRelationships] = useState<GuardianRelationship[]>([])
  const [activityLog, setActivityLog] = useState<ActivityLog[]>([])
  const [pendingRequests, setPendingRequests] = useState<GuardianRelationship[]>([])
  const [loading, setLoading] = useState(true)
  const [showRequestModal, setShowRequestModal] = useState(false)
  const [showRemoveModal, setShowRemoveModal] = useState<string | null>(null)
  const [newGuardianEmail, setNewGuardianEmail] = useState('')

  useEffect(() => {
    fetchGuardianData()
  }, [user, youthId])

  const fetchGuardianData = async () => {
    if (!user) return

    try {
      const targetUserId = youthId || user.id

      if (guardianView) {
        // Fetch relationships where current user is guardian
        const { data: guardianRelationships } = await supabase
          .from('guardian_relationships')
          .select(`
            *,
            profiles!youth_id(
              id, first_name, last_name, avatar_url, date_of_birth, location
            )
          `)
          .eq('guardian_id', user.id)

        setRelationships(guardianRelationships || [])

        // Fetch activity for supervised youth
        const youthIds = guardianRelationships?.map(r => r.youth_id) || []
        if (youthIds.length > 0) {
          const { data: activity } = await supabase
            .from('platform_analytics')
            .select('*')
            .in('user_id', youthIds)
            .order('created_at', { ascending: false })
            .limit(20)

          setActivityLog(activity || [])
        }
      } else {
        // Fetch relationships where current user is youth
        const { data: youthRelationships } = await supabase
          .from('guardian_relationships')
          .select(`
            *,
            profiles!guardian_id(
              id, first_name, last_name, avatar_url, email
            )
          `)
          .eq('youth_id', targetUserId)

        const approved = youthRelationships?.filter(r => r.is_approved) || []
        const pending = youthRelationships?.filter(r => !r.is_approved) || []

        setRelationships(approved)
        setPendingRequests(pending)

        // Fetch user's activity log
        const { data: activity } = await supabase
          .from('platform_analytics')
          .select('*')
          .eq('user_id', targetUserId)
          .order('created_at', { ascending: false })
          .limit(20)

        setActivityLog(activity || [])
      }
    } catch (error) {
      console.error('Error fetching guardian data:', error)
    } finally {
      setLoading(false)
    }
  }

  const sendGuardianRequest = async () => {
    if (!user || !newGuardianEmail.trim()) return

    try {
      // First, find the guardian by email
      const { data: guardianUser } = await supabase
        .from('users')
        .select('id, profiles(*)')
        .eq('email', newGuardianEmail.trim())
        .single()

      if (!guardianUser) {
        alert('No user found with that email address')
        return
      }

      // Create guardian relationship request
      const { error } = await supabase
        .from('guardian_relationships')
        .insert({
          guardian_id: guardianUser.id,
          youth_id: user.id,
          relationship_type: 'parent', // Default, can be changed later
          is_approved: false,
          oversight_level: 'full'
        })

      if (error) {
        if (error.code === '23505') { // Unique constraint violation
          alert('A guardian relationship with this user already exists')
        } else {
          throw error
        }
        return
      }

      // TODO: Send notification to guardian
      alert('Guardian request sent successfully!')
      setNewGuardianEmail('')
      setShowRequestModal(false)
      fetchGuardianData()
    } catch (error) {
      console.error('Error sending guardian request:', error)
      alert('Failed to send guardian request')
    }
  }

  const approveGuardianRequest = async (relationshipId: string, approve: boolean) => {
    try {
      if (approve) {
        const { error } = await supabase
          .from('guardian_relationships')
          .update({ is_approved: true })
          .eq('id', relationshipId)

        if (error) throw error
        alert('Guardian request approved!')
      } else {
        const { error } = await supabase
          .from('guardian_relationships')
          .delete()
          .eq('id', relationshipId)

        if (error) throw error
        alert('Guardian request declined')
      }

      fetchGuardianData()
    } catch (error) {
      console.error('Error handling guardian request:', error)
      alert('Failed to process request')
    }
  }

  const removeGuardian = async (relationshipId: string) => {
    try {
      const { error } = await supabase
        .from('guardian_relationships')
        .delete()
        .eq('id', relationshipId)

      if (error) throw error
      
      setShowRemoveModal(null)
      fetchGuardianData()
      alert('Guardian removed successfully')
    } catch (error) {
      console.error('Error removing guardian:', error)
      alert('Failed to remove guardian')
    }
  }

  const updateOversightLevel = async (relationshipId: string, newLevel: string) => {
    try {
      const { error } = await supabase
        .from('guardian_relationships')
        .update({ oversight_level: newLevel })
        .eq('id', relationshipId)

      if (error) throw error
      fetchGuardianData()
    } catch (error) {
      console.error('Error updating oversight level:', error)
    }
  }

  const getActivityDescription = (activity: ActivityLog) => {
    switch (activity.event_type) {
      case 'profile_update':
        return 'Updated profile information'
      case 'project_created':
        return 'Added a new project'
      case 'profile_view':
        return 'Profile was viewed by a business'
      case 'search':
        return 'Searched for opportunities'
      case 'contact_initiated':
        return 'Was contacted by a potential employer'
      default:
        return activity.event_type.replace('_', ' ')
    }
  }

  if (loading) {
    return <LoadingSpinner />
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <ShieldCheckIcon className="w-8 h-8 text-blue-600" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {guardianView ? 'Guardian Dashboard' : 'Guardian Oversight'}
            </h2>
            <p className="text-gray-600">
              {guardianView 
                ? 'Monitor and protect your supervised youth'
                : 'Manage guardians who can help keep you safe'
              }
            </p>
          </div>
        </div>
        
        {!guardianView && (
          <Button
            onClick={() => setShowRequestModal(true)}
            leftIcon={<UserGroupIcon className="w-4 h-4" />}
          >
            Add Guardian
          </Button>
        )}
      </div>

      {/* Pending Requests (Youth View) */}
      {!guardianView && pendingRequests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <ClockIcon className="w-5 h-5 text-yellow-500" />
              <span>Pending Guardian Requests</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingRequests.map((request) => (
                <div key={request.id} className="flex items-center justify-between p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                      <UserGroupIcon className="w-5 h-5 text-yellow-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {request.guardian_profile?.first_name} {request.guardian_profile?.last_name}
                      </p>
                      <p className="text-sm text-gray-600">
                        {request.guardian_profile?.email}
                      </p>
                      <p className="text-xs text-gray-500">
                        Requested {formatTimeAgo(request.created_at)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => approveGuardianRequest(request.id, false)}
                      leftIcon={<XCircleIcon className="w-4 h-4" />}
                    >
                      Decline
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => approveGuardianRequest(request.id, true)}
                      leftIcon={<CheckCircleIcon className="w-4 h-4" />}
                    >
                      Approve
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Active Guardians/Supervised Youth */}
      <Card>
        <CardHeader>
          <CardTitle>
            {guardianView ? 'Supervised Youth' : 'Your Guardians'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {relationships.length > 0 ? (
            <div className="space-y-4">
              {relationships.map((relationship) => {
                const person = guardianView 
                  ? relationship.youth_profile || relationship.profiles
                  : relationship.guardian_profile || relationship.profiles

                return (
                  <div key={relationship.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-4">
                      {person?.avatar_url ? (
                        <img
                          src={person.avatar_url}
                          alt={`${person.first_name} ${person.last_name}`}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                          <UserGroupIcon className="w-6 h-6 text-gray-400" />
                        </div>
                      )}
                      
                      <div>
                        <p className="font-medium text-gray-900">
                          {person?.first_name} {person?.last_name}
                        </p>
                        <p className="text-sm text-gray-600 capitalize">
                          {relationship.relationship_type.replace('_', ' ')}
                        </p>
                        <p className="text-xs text-gray-500">
                          {relationship.oversight_level === 'full' && 'Full oversight'}
                          {relationship.oversight_level === 'limited' && 'Limited oversight'}
                          {relationship.oversight_level === 'notification_only' && 'Notifications only'}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {guardianView && (
                        <select
                          value={relationship.oversight_level}
                          onChange={(e) => updateOversightLevel(relationship.id, e.target.value)}
                          className="text-sm border border-gray-300 rounded px-2 py-1"
                        >
                          <option value="full">Full Oversight</option>
                          <option value="limited">Limited</option>
                          <option value="notification_only">Notifications Only</option>
                        </select>
                      )}
                      
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setShowRemoveModal(relationship.id)}
                        leftIcon={<XCircleIcon className="w-4 h-4" />}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <UserGroupIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">
                {guardianView 
                  ? 'No youth under your supervision'
                  : 'No guardians added yet'
                }
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Activity Log */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <EyeIcon className="w-5 h-5" />
            <span>Recent Activity</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {activityLog.length > 0 ? (
            <div className="space-y-3">
              {activityLog.slice(0, 10).map((activity) => (
                <div key={activity.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-2 h-2 bg-blue-500 rounded-full" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-700">
                      {getActivityDescription(activity)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatTimeAgo(activity.created_at)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <ClockIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No recent activity</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Guardian Modal */}
      <Modal
        isOpen={showRequestModal}
        onClose={() => setShowRequestModal(false)}
        title="Add Guardian"
        size="md"
      >
        <div className="space-y-4">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start space-x-3">
              <InformationCircleIcon className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-700">
                <p className="font-medium mb-1">Adding a Guardian</p>
                <p>
                  Guardians can help monitor your account activity and provide additional 
                  safety oversight. They'll receive notifications about important activities 
                  and can help manage your privacy settings.
                </p>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Guardian's Email Address
            </label>
            <input
              type="email"
              value={newGuardianEmail}
              onChange={(e) => setNewGuardianEmail(e.target.value)}
              placeholder="guardian@example.com"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="flex justify-end space-x-3">
            <Button
              variant="outline"
              onClick={() => setShowRequestModal(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={sendGuardianRequest}
              disabled={!newGuardianEmail.trim()}
            >
              Send Request
            </Button>
          </div>
        </div>
      </Modal>

      {/* Remove Guardian Confirmation */}
      <ConfirmModal
        isOpen={!!showRemoveModal}
        onClose={() => setShowRemoveModal(null)}
        onConfirm={() => showRemoveModal && removeGuardian(showRemoveModal)}
        title="Remove Guardian"
        message="Are you sure you want to remove this guardian? They will lose access to monitor your account activity."
        confirmText="Remove"
        variant="danger"
      />
    </div>
  )
}