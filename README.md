# AI Local Language Assistant

A comprehensive multilingual AI assistant designed specifically for Indian languages (Telugu, Tamil, Hindi) with English support. This production-ready application provides chat, translation, voice interaction, and government form assistance.

## 🌟 Features

### 🗣️ Multilingual Chat
- Real-time chat in Telugu (తెలుగు), Tamil (தமிழ்), Hindi (हिन्दी), and English
- Automatic language detection
- Context-aware responses with cultural sensitivity
- Conversation history and management

### 📄 Document Translation
- Translate text between all supported languages
- Batch translation support
- Copy-to-clipboard functionality
- Translation history tracking

### 🎤 Voice Chat
- Speech-to-text in native languages
- Text-to-speech responses
- Real-time voice interaction
- Browser-based speech recognition

### 📋 Government Forms Assistant
- Help with Indian government forms and procedures
- Step-by-step guidance in local languages
- Document requirements and common mistakes
- State-specific information

## 🛠️ Tech Stack

### Frontend
- **Next.js 16** - React framework with App Router
- **TypeScript** - Type safety and better development experience
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Modern UI components
- **Framer Motion** - Smooth animations and transitions
- **Lucide React** - Beautiful icons

### Backend
- **Next.js API Routes** - Serverless API endpoints
- **Supabase** - Database and authentication
- **OpenAI GPT-4** - AI language model
- **Row Level Security** - Secure data access

### AI & Language Processing
- **OpenAI API** - Chat completion and language processing
- **Language Detection** - Automatic source language identification
- **Cultural Context** - India-specific knowledge and responses

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- Supabase account
- OpenAI API key

### 1. Clone and Install
```bash
git clone https://github.com/Jino-X/language-ai-assistant.git
cd language-ai-assistant
npm install
```

### 2. Environment Setup
Create a `.env.local` file in the root directory:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
OPENAI_API_KEY=your_openai_api_key
```

### 3. Database Setup
1. Create a new Supabase project
2. Run the SQL schema from `supabase/schema.sql` in your Supabase SQL editor
3. Enable authentication in your Supabase dashboard

### 4. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## 📁 Project Structure

```
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   ├── chat/          # Chat completion endpoint
│   │   ├── translate/     # Translation endpoint
│   │   └── forms/         # Government forms endpoint
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout with providers
│   └── page.tsx           # Main application page
├── components/            # React components
│   ├── auth/              # Authentication components
│   ├── chat/              # Chat interface
│   ├── forms/             # Government forms interface
│   ├── layout/            # Layout components
│   ├── translation/       # Translation interface
│   ├── voice/             # Voice chat interface
│   └── ui/                # shadcn/ui components
├── contexts/              # React contexts
│   └── AuthContext.tsx    # Authentication context
├── lib/                   # Utility libraries
│   ├── openai.ts          # OpenAI integration
│   ├── supabase.ts        # Supabase client
│   └── utils.ts           # Utility functions
├── supabase/              # Database schema
│   └── schema.sql         # Database setup SQL
└── types/                 # TypeScript type definitions
    └── speech.d.ts        # Web Speech API types
```

## 🎯 Usage Guide

### Authentication
1. **Sign Up**: Create account with email and preferred language
2. **Sign In**: Access your personalized dashboard
3. **Profile**: Manage language preferences and account settings

### Chat Interface
1. Select your preferred language from the dropdown
2. Type messages in any supported language
3. AI automatically detects and responds in the same language
4. View conversation history and language badges

### Translation
1. Choose source and target languages
2. Enter text to translate
3. Get instant translations with copy functionality
4. Use quick examples for common phrases

### Voice Chat
1. Click microphone to start voice recognition
2. Speak clearly in your selected language
3. AI responds with both text and speech
4. Control playback with speaker controls

### Government Forms
1. Select form category and specific form
2. Ask questions in your preferred language
3. Get detailed step-by-step guidance
4. Access common questions and tips

## 🔧 Configuration

### Language Support
The application supports these languages with their ISO codes:
- Telugu (te) - తెలుగు
- Tamil (ta) - தமிழ்
- Hindi (hi) - हिन्दी
- English (en) - English

### OpenAI Configuration
- **Model**: GPT-4 for high-quality responses
- **Temperature**: Optimized for each use case
- **Context**: India-specific cultural awareness
- **Safety**: Content filtering and appropriate responses

### Supabase Configuration
- **Authentication**: Email/password with email verification
- **Database**: PostgreSQL with Row Level Security
- **Real-time**: Live updates for chat messages
- **Storage**: Secure file handling for future features

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Manual Deployment
```bash
npm run build
npm start
```

## 🔒 Security Features

- **Row Level Security**: Database-level access control
- **Authentication**: Secure user management with Supabase Auth
- **API Protection**: Rate limiting and input validation
- **Data Privacy**: User data isolation and encryption
- **Content Safety**: AI response filtering and moderation

## 🌐 Browser Support

- **Chrome/Edge**: Full support including voice features
- **Firefox**: Chat and translation (limited voice support)
- **Safari**: Basic functionality (no voice features)
- **Mobile**: Responsive design with touch-friendly interface

## 📱 Mobile Experience

- Responsive design for all screen sizes
- Touch-optimized interface
- Mobile-friendly voice controls
- Offline-capable PWA features (future enhancement)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Check the documentation for common solutions
- Review the troubleshooting guide below

## 🔧 Troubleshooting

### Common Issues

**Voice features not working**
- Ensure you're using Chrome or Edge browser
- Check microphone permissions
- Verify HTTPS connection (required for speech API)

**Translation errors**
- Verify OpenAI API key is valid
- Check API usage limits
- Ensure proper language codes are used

**Authentication issues**
- Verify Supabase configuration
- Check email verification status
- Review browser console for errors

**Database connection problems**
- Confirm Supabase URL and keys
- Check Row Level Security policies
- Verify database schema is properly set up

## 🎉 Acknowledgments

- OpenAI for providing powerful language models
- Supabase for backend infrastructure
- The open-source community for amazing tools and libraries
- Indian language communities for cultural insights and feedback
