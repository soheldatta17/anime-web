# 🎌 Anime Web - Next-Generation Anime Discovery Platform

<div align="center">

![Anime Web Logo](https://img.shields.io/badge/Anime-Web-FF6B6B?style=for-the-badge&logo=react)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-black?style=for-the-badge&logo=framer)](https://www.framer.com/motion/)

*A modern, interactive anime discovery platform with AI-powered recommendations and immersive user experience.*

[🚀 Live Demo](#) • [📖 Documentation](#features) • [🐛 Report Bug](#) • [💡 Request Feature](#)

</div>

---

## ✨ Features

### 🎯 Core Functionality
- **Smart Search & Discovery** - Intelligent search with debounced real-time results
- **Lazy Loading** - Optimized performance with intersection observer-based content loading
- **Responsive Design** - Seamless experience across all devices and screen sizes
- **Interactive Browse Page** - Unique genre bubble navigation and advanced filtering
- **Detailed Anime Pages** - Comprehensive anime information with characters and recommendations

### 🤖 AI-Powered Assistant
- **Gemini AI Integration** - Advanced conversational AI for anime recommendations
- **Smart Suggestions** - Context-aware anime recommendations based on user preferences
- **Interactive Cards** - Visual anime suggestions with direct navigation
- **Expandable Chat** - Full-page chat experience for detailed conversations

### 🎨 User Experience
- **Framer Motion Animations** - Smooth, performant animations and transitions
- **Dark/Light Theme** - System-aware theme switching with persistence
- **Floating Assistant** - Always-accessible AI helper with minimized state
- **Interactive Components** - Hover effects, loading states, and micro-interactions
- **Sparkle Effects** - Delightful visual enhancements for better engagement

### 📊 State Management
- **Redux Toolkit** - Centralized state management with async thunks
- **Type-Safe Hooks** - Custom Redux hooks with TypeScript integration
- **Optimized Caching** - Efficient data fetching and caching strategies
- **Real-time Updates** - Synchronized state across all components

### 🎭 Content Features
- **Genre-Based Filtering** - Comprehensive genre categorization and filtering
- **Seasonal Anime** - Current and trending anime with seasonal updates
- **Top Anime Lists** - Curated lists of highest-rated anime
- **Character Information** - Detailed character profiles and relationships
- **Related Recommendations** - ML-powered content suggestions

---

## 🛠️ Tech Stack

### Frontend Framework
- **[Next.js 14](https://nextjs.org/)** - React framework with App Router
- **[TypeScript](https://www.typescriptlang.org/)** - Type-safe development
- **[Tailwind CSS](https://tailwindcss.com/)** - Utility-first CSS framework
- **[Framer Motion](https://www.framer.com/motion/)** - Production-ready motion library

### State Management
- **[Redux Toolkit](https://redux-toolkit.js.org/)** - Modern Redux state management
- **[React-Redux](https://react-redux.js.org/)** - Official React bindings

### UI Components
- **[shadcn/ui](https://ui.shadcn.com/)** - Re-usable component library
- **[Radix UI](https://www.radix-ui.com/)** - Unstyled, accessible UI primitives
- **[Lucide React](https://lucide.dev/)** - Beautiful & consistent icon library

### APIs & Services
- **[Jikan API](https://jikan.moe/)** - Unofficial MyAnimeList API
- **[Google Gemini AI](https://ai.google.dev/)** - Advanced AI for recommendations
- **[React Intersection Observer](https://www.npmjs.com/package/react-intersection-observer)** - Performance optimization

### Development Tools
- **[ESLint](https://eslint.org/)** - Code linting and quality
- **[PostCSS](https://postcss.org/)** - CSS transformation
- **[Autoprefixer](https://autoprefixer.github.io/)** - CSS vendor prefixing

---

## 🚀 Getting Started

### Prerequisites
```bash
Node.js >= 18.17.0
npm >= 9.0.0
```

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/soheldatta17/anime-web.git
   cd anime-web
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Add your API keys to `.env.local`:
   ```env
   NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
   NEXT_PUBLIC_APP_URL=http://localhost:4000
   NODE_ENV=development
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   ```
   Navigate to http://localhost:4000
   ```

### Build for Production

```bash
# Build the application
npm run build

# Start production server
npm start

# Export static files (if needed)
npm run export
```

---

## 📱 Screenshots

<div align="center">

### 🏠 Homepage with Featured Anime
![Homepage](https://via.placeholder.com/800x400/FF6B6B/FFFFFF?text=Homepage+Feature)

### 🔍 Interactive Browse & Search
![Browse Page](https://via.placeholder.com/800x400/4ECDC4/FFFFFF?text=Browse+%26+Search)

### 🤖 AI Assistant Chat
![AI Assistant](https://via.placeholder.com/800x400/45B7D1/FFFFFF?text=AI+Assistant)

### 📱 Mobile Responsive Design
![Mobile View](https://via.placeholder.com/400x600/96CEB4/FFFFFF?text=Mobile+View)

</div>

---

## 🏗️ Project Structure

```
anime-web/
├── 📁 app/                    # Next.js App Router
│   ├── 📄 globals.css         # Global styles
│   ├── 📄 layout.tsx          # Root layout component
│   ├── 📄 page.tsx            # Homepage
│   ├── 📁 anime/              # Anime detail pages
│   │   └── 📁 [id]/           # Dynamic anime routes
│   └── 📁 browse/             # Browse & search page
├── 📁 components/             # Reusable UI components
│   ├── 📄 anime-assistant.tsx # AI chat assistant
│   ├── 📄 anime-carousel.tsx  # Anime carousel slider
│   ├── 📄 anime-grid.tsx      # Grid layout component
│   ├── 📄 navbar.tsx          # Navigation component
│   └── 📁 ui/                 # shadcn/ui components
├── 📁 lib/                    # Utilities and configuration
│   ├── 📄 api.ts              # API endpoints and types
│   ├── 📄 utils.ts            # Helper functions
│   └── 📁 store/              # Redux store configuration
│       ├── 📄 index.ts        # Store setup
│       ├── 📄 hooks.ts        # Typed Redux hooks
│       └── 📁 slices/         # Redux slices
├── 📁 hooks/                  # Custom React hooks
├── 📄 next.config.js          # Next.js configuration
├── 📄 tailwind.config.ts      # Tailwind CSS config
└── 📄 package.json            # Dependencies and scripts
```

---

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_GEMINI_API_KEY` | Google Gemini AI API key for the chat assistant | Yes |
| `NEXT_PUBLIC_APP_URL` | Application URL for production deployment | No |
| `NODE_ENV` | Development environment setting | No |

### Development Settings

- **Port**: 4000 (configurable in `package.json`)
- **API Rate Limiting**: Implemented for Jikan API
- **Image Optimization**: Next.js Image component with lazy loading

---

## 📈 Performance Features

### 🚀 Optimization Techniques
- **Lazy Loading**: Components load only when visible
- **Image Optimization**: Next.js automatic image optimization
- **Code Splitting**: Automatic route-based code splitting
- **Caching Strategy**: Redux state persistence and API caching
- **Intersection Observer**: Efficient scroll-based loading

### 📊 Bundle Analysis
```bash
npm run analyze
```

---

## 🎨 Design System

### Color Palette
- **Primary**: `#FF6B6B` (Coral Red)
- **Secondary**: `#4ECDC4` (Turquoise)
- **Accent**: `#45B7D1` (Sky Blue)
- **Success**: `#96CEB4` (Mint Green)
- **Dark**: `#1A1A1A` (Rich Black)

### Typography
- **Headings**: Inter (Variable font)
- **Body**: Inter (Variable font)
- **Code**: JetBrains Mono

### Components
All components follow the [shadcn/ui](https://ui.shadcn.com/) design system with custom theming.

---

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

### Development Workflow

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Make your changes**
4. **Run tests**
   ```bash
   npm test
   ```
5. **Commit your changes**
   ```bash
   git commit -m 'Add: Amazing feature'
   ```
6. **Push to the branch**
   ```bash
   git push origin feature/amazing-feature
   ```
7. **Open a Pull Request**

### Commit Convention
We follow [Conventional Commits](https://www.conventionalcommits.org/):
- `feat:` New features
- `fix:` Bug fixes
- `docs:` Documentation
- `style:` Code style changes
- `refactor:` Code refactoring
- `test:` Testing
- `chore:` Maintenance

---

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **[Jikan API](https://jikan.moe/)** - For providing comprehensive anime data
- **[MyAnimeList](https://myanimelist.net/)** - Original data source
- **[Google Gemini](https://ai.google.dev/)** - AI-powered recommendations
- **[Vercel](https://vercel.com/)** - Deployment and hosting platform
- **[shadcn/ui](https://ui.shadcn.com/)** - Beautiful component library

---

## 📞 Support

<div align="center">

**Need help?** Join our community!

[![Discord](https://img.shields.io/badge/Discord-7289DA?style=for-the-badge&logo=discord&logoColor=white)](#)
[![Twitter](https://img.shields.io/badge/Twitter-1DA1F2?style=for-the-badge&logo=twitter&logoColor=white)](#)
[![GitHub Issues](https://img.shields.io/badge/GitHub-Issues-181717?style=for-the-badge&logo=github)](#)

</div>

---

<div align="center">

**Built with ❤️ by [Sohel Datta](https://github.com/soheldatta17)**

⭐ Star this repo if you find it helpful!

</div>

