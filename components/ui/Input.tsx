'use client'

import { InputHTMLAttributes, forwardRef, useState } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  variant?: 'default' | 'filled' | 'outlined'
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({
    className,
    type,
    label,
    error,
    helperText,
    leftIcon,
    rightIcon,
    variant = 'default',
    disabled,
    ...props
  }, ref) => {
    const [showPassword, setShowPassword] = useState(false)
    const [isFocused, setIsFocused] = useState(false)

    const isPassword = type === 'password'
    const inputType = isPassword && showPassword ? 'text' : type

    const baseStyles = 'block w-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2'
    
    const variants = {
      default: cn(
        'border border-gray-300 rounded-lg px-3 py-2',
        'focus:border-primary-500 focus:ring-primary-500',
        error && 'border-red-500 focus:border-red-500 focus:ring-red-500',
        disabled && 'bg-gray-50 cursor-not-allowed'
      ),
      filled: cn(
        'bg-gray-100 border-0 rounded-lg px-3 py-2',
        'focus:bg-white focus:ring-primary-500',
        error && 'bg-red-50 focus:ring-red-500',
        disabled && 'bg-gray-50 cursor-not-allowed'
      ),
      outlined: cn(
        'border-2 border-gray-300 rounded-lg px-3 py-2 bg-transparent',
        'focus:border-primary-500 focus:ring-primary-500',
        error && 'border-red-500 focus:border-red-500 focus:ring-red-500',
        disabled && 'bg-gray-50 cursor-not-allowed'
      )
    }

    const wrapperStyles = cn(
      'relative',
      leftIcon && 'pl-10',
      (rightIcon || isPassword) && 'pr-10'
    )

    return (
      <div className="space-y-2">
        {label && (
          <motion.label
            htmlFor={props.id}
            className={cn(
              'block text-sm font-medium transition-colors',
              error ? 'text-red-700' : 'text-gray-700',
              disabled && 'text-gray-400'
            )}
            animate={{
              color: isFocused && !error ? '#7F5AF0' : undefined
            }}
          >
            {label}
          </motion.label>
        )}
        
        <div className={wrapperStyles}>
          {leftIcon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <div className={cn(
                'h-5 w-5 transition-colors',
                error ? 'text-red-400' : 'text-gray-400',
                isFocused && !error && 'text-primary-500'
              )}>
                {leftIcon}
              </div>
            </div>
          )}
          
          <motion.input
            ref={ref}
            type={inputType}
            className={cn(
              baseStyles,
              variants[variant],
              leftIcon && 'pl-10',
              (rightIcon || isPassword) && 'pr-10',
              className
            )}
            disabled={disabled}
            onFocus={(e) => {
              setIsFocused(true)
              props.onFocus?.(e)
            }}
            onBlur={(e) => {
              setIsFocused(false)
              props.onBlur?.(e)
            }}
            whileFocus={{ scale: 1.01 }}
            {...props}
          />
          
          {(rightIcon || isPassword) && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
              {isPassword ? (
                <button
                  type="button"
                  className={cn(
                    'h-5 w-5 transition-colors focus:outline-none',
                    error ? 'text-red-400' : 'text-gray-400',
                    'hover:text-gray-600'
                  )}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeSlashIcon /> : <EyeIcon />}
                </button>
              ) : (
                <div className={cn(
                  'h-5 w-5 transition-colors',
                  error ? 'text-red-400' : 'text-gray-400',
                  isFocused && !error && 'text-primary-500'
                )}>
                  {rightIcon}
                </div>
              )}
            </div>
          )}
        </div>
        
        {(error || helperText) && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              'text-sm',
              error ? 'text-red-600' : 'text-gray-500'
            )}
          >
            {error || helperText}
          </motion.p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'

export { Input }