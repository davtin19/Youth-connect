'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ShieldCheckIcon,
  XMarkIcon,
  InformationCircleIcon,
  ExclamationTriangleIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import { MinorProtection } from '@/hooks/useAuth'

interface MinorProtectionBannerProps {
  profile: any
  userRole?: string
  className?: string
}

export default function MinorProtectionBanner({ 
  profile, 
  userRole = 'youth',
  className 
}: MinorProtectionBannerProps) {
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [isDismissed, setIsDismissed] = useState(false)

  if (!profile?.date_of_birth) return null

  const age = MinorProtection.calculateAge(profile.date_of_birth)
  const isMinor = age < 18
  
  if (!isMinor || isDismissed) return null

  const visibilitySettings = MinorProtection.getProfileVisibilitySettings(profile.date_of_birth)

  const getProtectionMessage = () => {
    switch (userRole) {
      case 'youth':
        return "Your profile has enhanced privacy protections because you're under 18. This helps keep you safe while showcasing your talents."
      case 'business':
        return "This talent is under 18 and has enhanced privacy protections. Special approval processes apply for contact and collaboration."
      case 'university':
        return "This student is under 18. Please follow appropriate academic guidelines and safety protocols for any interactions."
      case 'guardian':
        return "You're viewing a protected minor profile. You have oversight permissions as their guardian on YouthConnect."
      default:
        return "This profile belongs to someone under 18 and has enhanced privacy protections in place."
    }
  }

  const getActionButtons = () => {
    const buttons = []

    if (userRole === 'youth') {
      buttons.push(
        <Button
          key="privacy"
          variant="outline"
          size="sm"
          onClick={() => window.location.href = '/profile/privacy'}
          leftIcon={<ShieldCheckIcon className="w-4 h-4" />}
        >
          Privacy Settings
        </Button>
      )
    }

    if (userRole === 'business' || userRole === 'university') {
      buttons.push(
        <Button
          key="guidelines"
          variant="outline"
          size="sm"
          onClick={() => window.location.href = '/guidelines/minor-interaction'}
          leftIcon={<InformationCircleIcon className="w-4 h-4" />}
        >
          Safety Guidelines
        </Button>
      )
    }

    if (userRole === 'guardian') {
      buttons.push(
        <Button
          key="oversight"
          variant="outline"
          size="sm"
          onClick={() => window.location.href = '/guardian/dashboard'}
          leftIcon={<UserGroupIcon className="w-4 h-4" />}
        >
          Guardian Dashboard
        </Button>
      )
    }

    return buttons
  }

  return (
    <>
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className={className}
        >
          <Card variant="outlined" className="border-blue-200 bg-blue-50">
            <CardContent>
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <ShieldCheckIcon className="w-6 h-6 text-blue-600" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="text-sm font-semibold text-blue-900">
                      Protected Profile
                    </h3>
                    <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full font-medium">
                      Under 18
                    </span>
                  </div>
                  
                  <p className="text-sm text-blue-700 mb-3">
                    {getProtectionMessage()}
                  </p>
                  
                  <div className="flex items-center space-x-3">
                    {getActionButtons()}
                    
                    <button
                      onClick={() => setShowDetailsModal(true)}
                      className="text-sm text-blue-600 hover:text-blue-700 underline"
                    >
                      Learn more
                    </button>
                  </div>
                </div>
                
                <button
                  onClick={() => setIsDismissed(true)}
                  className="flex-shrink-0 p-1 text-blue-400 hover:text-blue-600 rounded-full hover:bg-blue-100 transition-colors"
                >
                  <XMarkIcon className="w-4 h-4" />
                </button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      {/* Details Modal */}
      <Modal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        title="Minor Protection Details"
        size="lg"
      >
        <div className="space-y-6">
          <div className="flex items-start space-x-3 p-4 bg-blue-50 rounded-lg">
            <ShieldCheckIcon className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-blue-900 mb-2">
                Enhanced Privacy Protection
              </h4>
              <p className="text-sm text-blue-700">
                YouthConnect automatically applies enhanced privacy protections for users under 18 
                to ensure their safety while allowing them to showcase their talents.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="font-semibold text-gray-900">Active Protections:</h4>
            
            <div className="grid gap-3">
              {visibilitySettings.showProtectedBadge && (
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <span className="text-sm text-gray-700">
                    Profile clearly marked as protected
                  </span>
                </div>
              )}
              
              {visibilitySettings.requireGuardianApproval && (
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <span className="text-sm text-gray-700">
                    Guardian approval required for contact
                  </span>
                </div>
              )}
              
              {visibilitySettings.limitContactMethods && (
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <span className="text-sm text-gray-700">
                    Limited contact methods available
                  </span>
                </div>
              )}
              
              {visibilitySettings.moderateAllContent && (
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <span className="text-sm text-gray-700">
                    All content moderated before publication
                  </span>
                </div>
              )}
            </div>
          </div>

          {userRole === 'business' || userRole === 'university' ? (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start space-x-3">
                <ExclamationTriangleIcon className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-yellow-900 mb-1">
                    Important Guidelines
                  </h4>
                  <ul className="text-sm text-yellow-700 space-y-1">
                    <li>• All interactions must follow appropriate professional standards</li>
                    <li>• Guardian approval may be required for formal opportunities</li>
                    <li>• Additional verification steps apply for employment/internships</li>
                    <li>• Report any safety concerns immediately</li>
                  </ul>
                </div>
              </div>
            </div>
          ) : null}

          <div className="flex justify-end space-x-3">
            <Button
              variant="outline"
              onClick={() => window.location.href = '/safety'}
            >
              Safety Center
            </Button>
            <Button
              onClick={() => setShowDetailsModal(false)}
            >
              Got it
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}