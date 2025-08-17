import { GoogleGenerativeAI } from '@google/generative-ai'
import { supabase } from './supabase'

interface ChatMessage {
  id: string
  type: 'user' | 'ai' | 'escalation' | 'error'
  message: string
  timestamp: Date
  escalated?: boolean
  escalationReason?: string
  suggestedActions?: Array<{
    type: string
    label: string
    action?: string
  }>
}

interface UserContext {
  userId?: string
  sessionId?: string
  role?: string
  location?: string
  language?: string
}

interface EscalationResponse {
  shouldEscalate: boolean
  reason?: string
  urgency?: 'low' | 'medium' | 'high' | 'urgent'
}

class YouthConnectAI {
  private genAI: GoogleGenerativeAI | null = null
  private model: any = null

  constructor() {
    if (process.env.GEMINI_API_KEY) {
      this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
      this.model = this.genAI.getGenerativeModel({ model: "gemini-pro" })
    }
  }

  private readonly systemPrompt = `
    You are the YouthConnect AI Assistant, helping users with Canada's premier 
    youth talent platform. You connect young talent (ages 15-25) with businesses, 
    colleges, and universities.
    
    PLATFORM CONTEXT:
    - Canadian focus, expanding to US
    - Ages 15+ (special protections for minors under 18)
    - Skills: Programming, Design, Social Media, Robotics, Creative Arts, etc.
    - User types: Youth, Business, University, Guardian
    - Features: Profile creation, talent discovery, project showcases
    - Safety: Guardian oversight, content moderation, privacy protection
    
    RESPONSE GUIDELINES:
    - Be helpful, professional, and youth-friendly
    - Use Canadian terminology and references (e.g., "university" not "college" for higher ed)
    - Escalate safety concerns immediately
    - Provide specific, actionable advice
    - Keep responses concise but complete (max 200 words)
    - Support both English and French
    - Always prioritize user safety, especially for minors
    
    ESCALATION TRIGGERS:
    - Safety concerns or inappropriate behavior
    - Complex technical issues
    - Account security problems
    - Legal or privacy questions
    - Billing or payment issues
    - Harassment or bullying reports
    - Age-inappropriate content
    
    COMMON TOPICS TO HELP WITH:
    - Profile optimization
    - Project showcasing
    - Skill development
    - Safety guidelines
    - Platform navigation
    - Opportunity matching
    - Reference requests
    - Portfolio building
    
    RESPONSE FORMAT:
    - Direct, actionable answers
    - Include relevant platform features
    - Suggest next steps when appropriate
    - Maintain encouraging, positive tone
  `

  async processQuery(userMessage: string, userContext: UserContext = {}): Promise<ChatMessage> {
    try {
      // Check for escalation triggers first
      const escalationCheck = this.shouldEscalate(userMessage)
      if (escalationCheck.shouldEscalate) {
        return this.generateEscalationResponse(escalationCheck, userMessage, userContext)
      }

      // If no Gemini API key, return basic response
      if (!this.model) {
        return {
          id: Date.now().toString(),
          type: 'ai',
          message: "I apologize, but the AI service is currently unavailable. Please try again later or contact our human support team for assistance.",
          timestamp: new Date(),
          suggestedActions: [
            { type: 'contact_support', label: 'Contact Human Support' }
          ]
        }
      }

      // Generate AI response
      const fullPrompt = `
        ${this.systemPrompt}
        
        USER CONTEXT:
        - Role: ${userContext.role || 'unknown'}
        - Location: ${userContext.location || 'Canada'}
        - Language: ${userContext.language || 'en'}
        
        USER QUESTION: ${userMessage}
        
        Provide a helpful response as the YouthConnect AI Assistant:
      `

      const startTime = Date.now()
      const result = await this.model.generateContent(fullPrompt)
      const response = result.response
      const text = response.text()
      const responseTime = Date.now() - startTime

      // Log interaction for improvement
      await this.logInteraction(userMessage, text, userContext, responseTime)

      return {
        id: Date.now().toString(),
        type: 'ai',
        message: text,
        timestamp: new Date(),
        escalated: false,
        suggestedActions: this.extractSuggestedActions(text, userContext)
      }

    } catch (error) {
      console.error('AI processing error:', error)
      
      // Log error for monitoring
      await this.logInteraction(
        userMessage, 
        'AI_ERROR: ' + (error as Error).message, 
        userContext, 
        0
      )

      return {
        id: Date.now().toString(),
        type: 'error',
        message: "I apologize, but I'm experiencing technical difficulties. Please try again or contact our human support team for immediate assistance.",
        timestamp: new Date(),
        escalated: true,
        escalationReason: 'technical_error',
        suggestedActions: [
          { type: 'retry', label: 'Try Again' },
          { type: 'contact_support', label: 'Contact Human Support' }
        ]
      }
    }
  }

  private shouldEscalate(message: string): EscalationResponse {
    const messageLower = message.toLowerCase()

    // Safety keywords (highest priority)
    const safetyKeywords = [
      'harassment', 'inappropriate', 'abuse', 'safety', 'danger', 'threat',
      'illegal', 'exploitation', 'bullying', 'discrimination', 'suicide',
      'self-harm', 'violence', 'stalking', 'predator', 'uncomfortable',
      'scared', 'help me', 'someone is', 'report', 'inappropriate contact'
    ]
    
    // Technical issue keywords
    const technicalKeywords = [
      'can\'t login', 'account locked', 'payment issue', 'billing problem',
      'data loss', 'security breach', 'hacked account', 'password reset',
      'can\'t access', 'error message', 'bug', 'broken'
    ]

    // Legal/compliance keywords
    const legalKeywords = [
      'privacy policy', 'terms of service', 'legal issue', 'compliance',
      'PIPEDA', 'GDPR', 'data protection', 'copyright', 'intellectual property',
      'lawsuit', 'legal action', 'rights'
    ]

    // Age-related concerns
    const ageKeywords = [
      'underage', 'minor', 'under 18', 'guardian permission', 'parent consent',
      'age verification', 'too young'
    ]

    if (safetyKeywords.some(keyword => messageLower.includes(keyword))) {
      return { shouldEscalate: true, reason: 'safety_concern', urgency: 'urgent' }
    }

    if (ageKeywords.some(keyword => messageLower.includes(keyword))) {
      return { shouldEscalate: true, reason: 'age_concern', urgency: 'high' }
    }

    if (technicalKeywords.some(keyword => messageLower.includes(keyword))) {
      return { shouldEscalate: true, reason: 'technical_issue', urgency: 'medium' }
    }

    if (legalKeywords.some(keyword => messageLower.includes(keyword))) {
      return { shouldEscalate: true, reason: 'legal_question', urgency: 'medium' }
    }

    return { shouldEscalate: false }
  }

  private generateEscalationResponse(
    escalation: EscalationResponse, 
    originalMessage: string, 
    userContext: UserContext
  ): ChatMessage {
    const responses = {
      safety_concern: {
        message: "Thank you for bringing this safety concern to our attention. This issue requires immediate human support. I'm connecting you with our safety team right now. In the meantime, if this is an emergency, please contact local authorities at 911.",
        urgency: 'urgent' as const
      },
      age_concern: {
        message: "I understand you have questions about age requirements and protections. Let me connect you with our youth safety team who can provide proper guidance about guardian permissions and age-appropriate features.",
        urgency: 'high' as const
      },
      technical_issue: {
        message: "I understand you're experiencing a technical issue. Let me connect you with our technical support team who can provide specialized assistance with your account and resolve this issue quickly.",
        urgency: 'medium' as const
      },
      legal_question: {
        message: "This question involves our legal policies and compliance. I'm routing your inquiry to our legal and privacy team who can provide accurate information about our terms, privacy policy, and data protection practices.",
        urgency: 'medium' as const
      }
    }

    const response = responses[escalation.reason as keyof typeof responses] || responses.technical_issue

    // Create support ticket automatically
    this.createEscalationTicket(escalation.reason!, originalMessage, response.urgency, userContext)

    return {
      id: Date.now().toString(),
      type: 'escalation',
      message: response.message,
      timestamp: new Date(),
      escalated: true,
      escalationReason: escalation.reason,
      suggestedActions: [
        { type: 'wait_support', label: 'Wait for Support Team' },
        { type: 'emergency', label: 'Emergency? Call 911' }
      ]
    }
  }

  private async createEscalationTicket(
    reason: string, 
    originalMessage: string, 
    urgency: string, 
    userContext: UserContext
  ) {
    try {
      const ticketData = {
        user_id: userContext.userId || null,
        ticket_type: this.mapReasonToTicketType(reason),
        priority: urgency === 'urgent' ? 'urgent' : 'high',
        subject: `AI Escalation: ${reason}`,
        description: `Original user message: ${originalMessage}\n\nAuto-escalated by AI assistant for ${reason}\n\nUser Context: ${JSON.stringify(userContext, null, 2)}`,
        status: 'open'
      }

      const { error } = await supabase
        .from('support_tickets')
        .insert(ticketData)

      if (error) {
        console.error('Error creating escalation ticket:', error)
      }
    } catch (error) {
      console.error('Escalation ticket creation failed:', error)
    }
  }

  private mapReasonToTicketType(reason: string): string {
    const mapping: Record<string, string> = {
      'safety_concern': 'safety',
      'age_concern': 'safety',
      'technical_issue': 'technical',
      'legal_question': 'general'
    }
    return mapping[reason] || 'general'
  }

  private async logInteraction(
    question: string, 
    response: string, 
    userContext: UserContext, 
    responseTime: number = 0
  ) {
    try {
      await supabase
        .from('chat_interactions')
        .insert({
          user_id: userContext.userId || null,
          session_id: userContext.sessionId || null,
          question: question,
          ai_response: response,
          response_time_ms: responseTime,
          language: userContext.language || 'en',
          escalated_to_human: response.includes('AI Escalation') || response.includes('connect you with')
        })
    } catch (error) {
      console.error('Failed to log interaction:', error)
    }
  }

  private extractSuggestedActions(response: string, userContext: UserContext) {
    const actions: Array<{ type: string; label: string; action?: string }> = []
    
    // Common action suggestions based on response content
    if (response.toLowerCase().includes('profile')) {
      actions.push({ 
        type: 'edit_profile', 
        label: 'Edit Your Profile',
        action: '/profile/edit'
      })
    }
    
    if (response.toLowerCase().includes('search') || response.toLowerCase().includes('find')) {
      actions.push({ 
        type: 'search_talent', 
        label: 'Search Talent',
        action: '/talent'
      })
    }
    
    if (response.toLowerCase().includes('project')) {
      actions.push({ 
        type: 'add_project', 
        label: 'Add a Project',
        action: '/projects/new'
      })
    }
    
    if (response.toLowerCase().includes('reference')) {
      actions.push({ 
        type: 'request_reference', 
        label: 'Request Reference',
        action: '/references/request'
      })
    }

    // Role-specific suggestions
    if (userContext.role === 'youth') {
      if (response.toLowerCase().includes('skill') || response.toLowerCase().includes('learn')) {
        actions.push({ 
          type: 'view_resources', 
          label: 'Learning Resources',
          action: '/resources'
        })
      }
    }

    if (userContext.role === 'business') {
      if (response.toLowerCase().includes('hire') || response.toLowerCase().includes('opportunity')) {
        actions.push({ 
          type: 'post_opportunity', 
          label: 'Post Opportunity',
          action: '/opportunities/create'
        })
      }
    }
    
    // Always offer human support as fallback
    if (actions.length === 0) {
      actions.push({ 
        type: 'contact_support', 
        label: 'Contact Human Support',
        action: '/support'
      })
    }
    
    return actions.slice(0, 3) // Limit to 3 actions
  }

  // Method to get common questions based on user role
  getCommonQuestions(role?: string): Array<{ question: string; category: string }> {
    const commonQuestions = {
      youth: [
        { question: "How do I create a compelling profile?", category: "Profile" },
        { question: "What projects should I showcase?", category: "Portfolio" },
        { question: "How do I request a reference?", category: "References" },
        { question: "What if I'm under 18?", category: "Safety" },
        { question: "How do I improve my skills?", category: "Development" },
        { question: "What opportunities are available?", category: "Opportunities" }
      ],
      business: [
        { question: "How do I find the right talent?", category: "Search" },
        { question: "What's the hiring process?", category: "Hiring" },
        { question: "How do I verify youth credentials?", category: "Verification" },
        { question: "What are the safety guidelines?", category: "Safety" },
        { question: "How do I post an opportunity?", category: "Opportunities" },
        { question: "What about working with minors?", category: "Compliance" }
      ],
      university: [
        { question: "How do I verify student profiles?", category: "Verification" },
        { question: "What recruitment tools are available?", category: "Recruitment" },
        { question: "How do I showcase programs?", category: "Programs" },
        { question: "What's the academic partnership process?", category: "Partnerships" }
      ],
      guardian: [
        { question: "How do I monitor my child's activity?", category: "Monitoring" },
        { question: "What safety features are available?", category: "Safety" },
        { question: "How do I approve contacts?", category: "Permissions" },
        { question: "What information is visible?", category: "Privacy" }
      ]
    }

    return commonQuestions[role as keyof typeof commonQuestions] || commonQuestions.youth
  }

  // Method to rate AI response quality (for improvement)
  async rateResponse(interactionId: string, rating: 'helpful' | 'not_helpful', feedback?: string) {
    try {
      await supabase
        .from('chat_interactions')
        .update({
          was_helpful: rating === 'helpful',
          escalation_reason: feedback
        })
        .eq('id', interactionId)
    } catch (error) {
      console.error('Failed to rate response:', error)
    }
  }
}

// Export singleton instance
export const youthConnectAI = new YouthConnectAI()
export type { ChatMessage, UserContext }
export default YouthConnectAI