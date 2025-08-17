'use client'

import { useState, useEffect } from 'react'
import { motion, useAnimation } from 'framer-motion'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { 
  MagnifyingGlassIcon,
  PlayIcon,
  StarIcon,
  MapPinIcon,
  CodeBracketIcon,
  PaintBrushIcon,
  CameraIcon,
  CogIcon
} from '@heroicons/react/24/outline'
import Link from 'next/link'

const skillCategories = [
  { name: 'All Talent', icon: StarIcon, count: '500+', color: 'from-purple-500 to-purple-600' },
  { name: 'Coding', icon: CodeBracketIcon, count: '120+', color: 'from-blue-500 to-blue-600' },
  { name: 'Design', icon: PaintBrushIcon, count: '85+', color: 'from-pink-500 to-pink-600' },
  { name: 'Social Media', icon: CameraIcon, count: '90+', color: 'from-green-500 to-green-600' },
  { name: 'Robotics', icon: CogIcon, count: '45+', color: 'from-orange-500 to-orange-600' },
  { name: 'Remote', icon: MapPinIcon, count: '200+', color: 'from-teal-500 to-teal-600' },
]

const statsData = [
  { label: 'Young Talents', value: '500+', description: 'Verified profiles' },
  { label: 'Companies', value: '50+', description: 'Hiring partners' },
  { label: 'Universities', value: '25+', description: 'Academic institutions' },
  { label: 'Success Rate', value: '92%', description: 'Successful connections' },
]

const floatingElements = [
  { emoji: '🚀', x: 10, y: 20, delay: 0 },
  { emoji: '💡', x: 85, y: 15, delay: 0.5 },
  { emoji: '🎯', x: 15, y: 70, delay: 1 },
  { emoji: '⚡', x: 80, y: 75, delay: 1.5 },
  { emoji: '🌟', x: 50, y: 10, delay: 2 },
  { emoji: '🔥', x: 90, y: 50, delay: 2.5 },
]

export default function HeroSection() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSkill, setSelectedSkill] = useState('All Talent')
  const controls = useAnimation()

  useEffect(() => {
    controls.start('visible')
  }, [controls])

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.25, 0.25, 0.25, 0.75],
      },
    },
  }

  const handleSearch = () => {
    // Navigate to talent search page with query
    window.location.href = `/talent?q=${encodeURIComponent(searchQuery)}&skill=${encodeURIComponent(selectedSkill)}`
  }

  return (
    <section className="relative min-h-screen bg-gradient-to-br from-gray-50 via-white to-purple-50 overflow-hidden">
      {/* Floating Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {floatingElements.map((element, index) => (
          <motion.div
            key={index}
            className="absolute text-4xl opacity-20"
            style={{ left: `${element.x}%`, top: `${element.y}%` }}
            animate={{
              y: [0, -20, 0],
              rotate: [0, 10, -10, 0],
            }}
            transition={{
              duration: 4 + index,
              repeat: Infinity,
              delay: element.delay,
              ease: "easeInOut",
            }}
          >
            {element.emoji}
          </motion.div>
        ))}
      </div>

      {/* Gradient Orbs */}
      <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
      <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-[80vh]">
          {/* Left Column - Content */}
          <motion.div
            className="space-y-8"
            variants={containerVariants}
            initial="hidden"
            animate={controls}
          >
            {/* Badge */}
            <motion.div variants={itemVariants}>
              <div className="inline-flex items-center px-4 py-2 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                <StarIcon className="w-4 h-4 mr-2" />
                Canada's #1 Youth Talent Platform
              </div>
            </motion.div>

            {/* Main Heading */}
            <motion.div variants={itemVariants} className="space-y-4">
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight">
                Discover{' '}
                <span className="gradient-text">Young Talent</span>
              </h1>
              <p className="text-xl md:text-2xl text-gray-600 leading-relaxed">
                Connect with Canada's next generation of innovators, creators, 
                and problem-solvers. Find exceptional youth talent for 
                internships, projects, and future opportunities.
              </p>
            </motion.div>

            {/* Search Bar */}
            <motion.div 
              variants={itemVariants}
              className="bg-white rounded-2xl p-2 shadow-lg border border-gray-200"
            >
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1">
                  <Input
                    placeholder="Search for talent, skills, or location..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="border-0 bg-transparent text-lg"
                    leftIcon={<MagnifyingGlassIcon className="w-5 h-5" />}
                  />
                </div>
                <Button
                  onClick={handleSearch}
                  size="lg"
                  className="px-8 py-3 text-lg font-semibold"
                >
                  Find Talent
                </Button>
              </div>
            </motion.div>

            {/* Skill Tags */}
            <motion.div variants={itemVariants}>
              <p className="text-sm text-gray-500 mb-3">Popular searches:</p>
              <div className="flex flex-wrap gap-3">
                {skillCategories.map((skill) => {
                  const IconComponent = skill.icon
                  return (
                    <motion.button
                      key={skill.name}
                      className={`
                        inline-flex items-center px-4 py-2 rounded-full text-sm font-medium transition-all duration-200
                        ${selectedSkill === skill.name 
                          ? 'bg-gradient-to-r text-white shadow-lg' 
                          : 'bg-white text-gray-700 border border-gray-300 hover:border-purple-300 hover:bg-purple-50'
                        }
                      `}
                      style={selectedSkill === skill.name ? {
                        background: `linear-gradient(135deg, ${skill.color.split(' ')[0].replace('from-', '')} 0%, ${skill.color.split(' ')[1].replace('to-', '')} 100%)`
                      } : {}}
                      onClick={() => setSelectedSkill(skill.name)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <IconComponent className="w-4 h-4 mr-2" />
                      {skill.name}
                      <span className="ml-2 px-2 py-0.5 bg-black/20 rounded-full text-xs">
                        {skill.count}
                      </span>
                    </motion.button>
                  )
                })}
              </div>
            </motion.div>

            {/* Stats */}
            <motion.div variants={itemVariants}>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                {statsData.map((stat, index) => (
                  <motion.div
                    key={stat.label}
                    className="text-center"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1 + index * 0.1, duration: 0.5 }}
                  >
                    <div className="text-2xl sm:text-3xl font-bold text-gray-900">
                      {stat.value}
                    </div>
                    <div className="text-sm font-medium text-gray-600">
                      {stat.label}
                    </div>
                    <div className="text-xs text-gray-500">
                      {stat.description}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column - Video/Visual */}
          <motion.div
            className="relative"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            <div className="relative">
              {/* Main Video Container */}
              <div className="relative bg-gradient-to-br from-purple-600 to-purple-800 rounded-3xl p-8 shadow-2xl">
                <motion.div
                  className="aspect-video bg-black/20 rounded-2xl flex items-center justify-center backdrop-blur-sm"
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.3 }}
                >
                  <motion.button
                    className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm hover:bg-white/30 transition-colors group"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <PlayIcon className="w-8 h-8 text-white ml-1 group-hover:text-purple-100" />
                  </motion.button>
                </motion.div>
                
                {/* Video Info */}
                <div className="mt-6 text-white">
                  <h3 className="text-xl font-semibold mb-2">
                    See how YouthConnect works
                  </h3>
                  <p className="text-purple-100 text-sm">
                    Watch our 2-minute demo to see how easy it is to discover and connect with talented youth across Canada.
                  </p>
                </div>
              </div>

              {/* Floating Cards */}
              <motion.div
                className="absolute -top-4 -left-4 bg-white rounded-xl p-4 shadow-lg"
                animate={{
                  y: [0, -10, 0],
                  rotate: [-2, 2, -2],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                    <CodeBracketIcon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900">
                      Alex Chen, 17
                    </div>
                    <div className="text-xs text-gray-500">
                      Full-Stack Developer
                    </div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                className="absolute -bottom-4 -right-4 bg-white rounded-xl p-4 shadow-lg"
                animate={{
                  y: [0, 10, 0],
                  rotate: [2, -2, 2],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 2,
                }}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-pink-600 rounded-full flex items-center justify-center">
                    <PaintBrushIcon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900">
                      Sarah Johnson, 16
                    </div>
                    <div className="text-xs text-gray-500">
                      UI/UX Designer
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom CTA */}
      <motion.div
        className="relative text-center pb-16"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 1.5 }}
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Ready to discover exceptional talent?
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/signup?role=business">
              <Button size="lg" className="px-8">
                I'm Hiring Talent
              </Button>
            </Link>
            <Link href="/auth/signup?role=youth">
              <Button variant="outline" size="lg" className="px-8">
                I'm Young Talent
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  )
}