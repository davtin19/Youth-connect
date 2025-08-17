# YouthConnect - Modern Talent Discovery Platform

**Connecting Young Canadian Talent (Ages 15+) with Businesses, Colleges, and Universities**

A production-ready web application with mobile-first design, focusing on Gen Z user experience while maintaining professional credibility for business users.

🔗 **Live Demo Reference:** https://zzadrobt.gensparkspace.com/

## 🏗️ Technical Architecture

### Frontend Stack
- **Framework:** Next.js 14+ (App Router)
- **Styling:** TailwindCSS + Headless UI components
- **State Management:** Zustand + React Context
- **Animations:** Framer Motion
- **Icons:** Heroicons + Custom SVGs
- **Typography:** Inter font family
- **UI Approach:** Mobile-first, Instagram/TikTok-inspired design

### Backend & Database
- **Backend:** Supabase (PostgreSQL + Auth + Storage + Realtime)
- **Authentication:** Supabase Auth with Google OAuth
- **File Storage:** Supabase Storage with CDN
- **Real-time Features:** Supabase Realtime subscriptions
- **API:** Auto-generated REST API + custom Edge Functions

### AI Integration
- **Chatbot:** Google Gemini API for intelligent customer support
- **Purpose:** Handle common questions, escalate complex issues
- **Languages:** English + French (Canadian market)

### Deployment
- **Frontend Hosting:** Vercel
- **Database:** Supabase Cloud
- **Domain:** Custom domain with SSL
- **CDN:** Global content delivery via Supabase

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Supabase account
- Google Gemini API key
- Vercel account (for deployment)

### 1. Environment Setup

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

Required environment variables:
```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Google Gemini AI
GEMINI_API_KEY=your-gemini-api-key

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

### 2. Database Setup

1. Create a new Supabase project
2. Run the SQL schema in `database/schema.sql`
3. Configure authentication providers (Google OAuth)
4. Set up storage buckets: `avatars`, `project-images`, `documents`

### 3. Installation & Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

Visit `http://localhost:3000` to see the application.

## 🎯 Key Features

### ✅ Completed Features

#### 🔐 **Authentication & Security**
- **Multi-role system:** Youth, Business, University, Guardian
- **Supabase Auth** with Google OAuth integration
- **Row Level Security (RLS)** for data protection
- **Minor protection** with enhanced privacy controls
- **Guardian oversight** system for users under 18

#### 🎨 **Modern UI/UX**
- **Mobile-first design** optimized for Gen Z
- **Framer Motion animations** with acquire.com-inspired effects
- **Glassmorphism** and gradient designs
- **Dark/light theme** support
- **Responsive layouts** across all devices

#### 🔍 **Advanced Search & Discovery**
- **Real-time search** with debouncing and suggestions
- **Multi-field filtering** (skills, location, experience, availability)
- **Smart talent matching** algorithms
- **Bookmark system** for businesses
- **Advanced filters** panel

#### 👤 **Profile Management**
- **Rich user profiles** with projects, skills, and references
- **Project portfolios** with image/video support
- **Reference system** with verification
- **Profile completion** tracking and tips
- **Privacy controls** for minors

#### 📊 **Role-specific Dashboards**
- **Youth Dashboard:** Profile optimization, project showcase, opportunities
- **Business Dashboard:** Talent discovery, saved profiles, analytics
- **University Dashboard:** Student recruitment, program promotion
- **Guardian Dashboard:** Monitor supervised youth, approve contacts

#### 🤖 **AI-Powered Support**
- **Google Gemini integration** for intelligent assistance
- **Context-aware responses** based on user role and location
- **Safety escalation** for sensitive topics
- **Multi-language support** (English/French)
- **Learning feedback loop** for continuous improvement

#### 🛡️ **Safety & Compliance**
- **Minor protection** with automatic age detection
- **Guardian approval** system for contacts
- **Content moderation** for all user-generated content
- **Safety reporting** mechanisms
- **PIPEDA/GDPR compliance** ready

### 🔄 **Core User Flows**

#### For Youth (15+ years)
1. **Sign up** with age verification
2. **Complete profile** with skills and projects
3. **Showcase work** through project portfolios
4. **Connect with mentors** and receive opportunities
5. **Build references** from teachers/supervisors

#### For Businesses
1. **Search talent** by skills, location, experience
2. **Review profiles** and project portfolios
3. **Save interesting candidates** to bookmarks
4. **Contact talent** (with guardian approval for minors)
5. **Post opportunities** and internships

#### For Universities
1. **Discover students** in target demographics
2. **Verify academic achievements** and projects
3. **Recruit for programs** and research opportunities
4. **Partner with high schools** for pipeline programs

#### For Guardians
1. **Oversee minor's account** activity and interactions
2. **Approve contact requests** from businesses
3. **Monitor safety** and privacy settings
4. **Receive notifications** about account activity

## 📁 Project Structure

```
youthconnect/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── api/               # API routes
│   │   ├── auth/              # Authentication pages
│   │   └── globals.css        # Global styles
│   └── components/            # React components
│       ├── ui/                # Reusable UI components
│       ├── auth/              # Authentication components
│       ├── talent/            # Talent discovery components
│       ├── dashboard/         # User dashboards
│       ├── search/            # Search and filtering
│       ├── support/           # AI chat and support
│       ├── protection/        # Minor safety features
│       └── layout/            # Layout components
├── hooks/                     # Custom React hooks
├── lib/                       # Utility functions and services
├── database/                  # Database schema and migrations
├── public/                    # Static assets
└── docs/                      # Documentation
```

## 🛠️ Development Guidelines

### Code Style
- **TypeScript** for type safety
- **ESLint + Prettier** for code formatting
- **Conventional commits** for git history
- **Component-driven development** with Storybook (optional)

### Security Best Practices
- **Never expose API keys** in client-side code
- **Validate all inputs** on both client and server
- **Use RLS policies** for database security
- **Implement rate limiting** for API endpoints
- **Regular security audits** with `npm audit`

### Performance Optimization
- **Image optimization** with Next.js Image component
- **Code splitting** and lazy loading
- **Database query optimization** with proper indexing
- **CDN usage** for static assets
- **Caching strategies** with SWR

## 🚀 Deployment

### Vercel Deployment (Recommended)

1. **Connect to Vercel:**
   ```bash
   npm i -g vercel
   vercel login
   vercel --prod
   ```

2. **Configure environment variables** in Vercel dashboard

3. **Set up custom domain** and SSL certificates

### Alternative Deployment Options
- **Netlify:** For static site generation
- **Railway:** For full-stack deployment
- **AWS Amplify:** For enterprise solutions

## 📊 Monitoring & Analytics

### Built-in Analytics
- **User engagement** tracking
- **Search behavior** analysis
- **Profile completion** metrics
- **Safety incident** reporting

### Recommended Integrations
- **Google Analytics 4** for web analytics
- **Sentry** for error monitoring
- **Hotjar** for user behavior insights
- **Mixpanel** for product analytics

## 🔧 Configuration

### Feature Flags
Enable/disable features through environment variables:
```env
NEXT_PUBLIC_ENABLE_AI_CHAT=true
NEXT_PUBLIC_ENABLE_GUARDIAN_MODE=true
NEXT_PUBLIC_ENABLE_ANALYTICS=true
```

### Customization
- **Branding:** Update colors in `tailwind.config.ts`
- **Content:** Modify text in component files
- **Features:** Add/remove features through environment variables

## 🤝 Contributing

### Development Workflow
1. **Fork** the repository
2. **Create feature branch:** `git checkout -b feature/amazing-feature`
3. **Commit changes:** `git commit -m 'Add amazing feature'`
4. **Push to branch:** `git push origin feature/amazing-feature`
5. **Open Pull Request**

### Code Review Process
- **Automated testing** with GitHub Actions
- **Security scanning** with CodeQL
- **Manual review** by maintainers
- **Deployment preview** with Vercel

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Documentation
- **API Reference:** `/docs/api.md`
- **Component Library:** `/docs/components.md`
- **Deployment Guide:** `/docs/deployment.md`

### Community
- **GitHub Issues:** Bug reports and feature requests
- **Discussions:** Community support and ideas
- **Discord:** Real-time developer chat (coming soon)

### Professional Support
For enterprise deployment and custom development:
- Email: support@youthconnect.ca
- Website: https://youthconnect.ca/enterprise

---

**Built with ❤️ for Canada's next generation of talent**

*Empowering young Canadians to showcase their skills and connect with meaningful opportunities.*
