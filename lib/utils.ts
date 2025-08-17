import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date))
}

export function formatTimeAgo(date: string | Date) {
  const now = new Date()
  const target = new Date(date)
  const diffInSeconds = Math.floor((now.getTime() - target.getTime()) / 1000)

  if (diffInSeconds < 60) {
    return 'Just now'
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60)
  if (diffInMinutes < 60) {
    return `${diffInMinutes}m ago`
  }

  const diffInHours = Math.floor(diffInMinutes / 60)
  if (diffInHours < 24) {
    return `${diffInHours}h ago`
  }

  const diffInDays = Math.floor(diffInHours / 24)
  if (diffInDays < 7) {
    return `${diffInDays}d ago`
  }

  return formatDate(date)
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function generateAvatar(name: string) {
  const initials = name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
  
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=7F5AF0&color=fff&size=128&font-size=0.6`
}

export function isValidEmail(email: string) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function isValidCanadianPhone(phone: string) {
  const phoneRegex = /^(\+?1[-.\s]?)?(\(?[0-9]{3}\)?[-.\s]?)?[0-9]{3}[-.\s]?[0-9]{4}$/
  return phoneRegex.test(phone)
}

export function calculateProfileCompletion(profile: any) {
  const fields = [
    'first_name',
    'last_name',
    'bio',
    'location',
    'skills',
    'experience_level',
    'availability',
    'avatar_url'
  ]
  
  const completed = fields.filter(field => {
    const value = profile[field]
    if (Array.isArray(value)) {
      return value.length > 0
    }
    return value && value.trim() !== ''
  })
  
  const percentage = Math.round((completed.length / fields.length) * 100)
  
  const missing = fields
    .filter(field => {
      const value = profile[field]
      if (Array.isArray(value)) {
        return value.length === 0
      }
      return !value || value.trim() === ''
    })
    .map(field => ({
      field,
      label: getFieldLabel(field),
      action: getFieldAction(field)
    }))
  
  return { percentage, completed: completed.length, total: fields.length, missing }
}

function getFieldLabel(field: string) {
  const labels: Record<string, string> = {
    first_name: 'First Name',
    last_name: 'Last Name',
    bio: 'Bio/Description',
    location: 'Location',
    skills: 'Skills',
    experience_level: 'Experience Level',
    availability: 'Availability',
    avatar_url: 'Profile Picture'
  }
  return labels[field] || field
}

function getFieldAction(field: string) {
  const actions: Record<string, string> = {
    first_name: 'add_basic_info',
    last_name: 'add_basic_info',
    bio: 'add_bio',
    location: 'add_location',
    skills: 'add_skills',
    experience_level: 'add_experience',
    availability: 'add_availability',
    avatar_url: 'upload_photo'
  }
  return actions[field] || 'edit_profile'
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout
  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}