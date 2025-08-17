import { NextRequest, NextResponse } from 'next/server'
import { youthConnectAI } from '@/lib/ai-service'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { message, userContext } = body

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Message is required and must be a string' },
        { status: 400 }
      )
    }

    // Process the message with AI
    const response = await youthConnectAI.processQuery(message, userContext || {})

    return NextResponse.json(response)
  } catch (error) {
    console.error('AI Chat API Error:', error)
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: "I'm sorry, but I'm experiencing technical difficulties. Please try again or contact human support."
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    status: 'YouthConnect AI Chat API is running',
    version: '1.0.0',
    features: [
      'Youth talent guidance',
      'Platform navigation help',
      'Safety escalation',
      'Multi-language support',
      'Context-aware responses'
    ]
  })
}