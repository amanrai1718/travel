# 🏗️ CivicFix - Project Structure

```
civicfix/
│
├── 📄 index.html              # Landing page with hero, features, how it works
├── 📄 auth.html               # Authentication page (sign in/sign up)
├── 📄 user.html               # User dashboard (report & track issues)
├── 📄 admin.html              # Admin dashboard (manage all issues)
├── 📄 map.html                # Interactive map with issue markers
│
├── 📁 css/                    # Stylesheets
│   ├── main.css               # Core styles, variables, components
│   ├── landing.css            # Landing page specific styles
│   ├── auth.css               # Authentication page styles
│   ├── dashboard.css          # Shared dashboard styles (user & admin)
│   ├── map.css                # Map page styles
│   └── admin.css              # Admin-specific styles
│
├── 📁 js/                     # JavaScript modules
│   ├── firebase-config.js     # Firebase initialization
│   ├── theme.js               # Dark mode toggle logic
│   ├── landing.js             # Landing page interactions
│   ├── auth.js                # Authentication logic
│   ├── user-dashboard.js      # User dashboard functionality
│   ├── admin-dashboard.js     # Admin dashboard functionality
│   └── map.js                 # Google Maps integration
│
├── 📄 package.json            # Project metadata & scripts
├── 📄 package-lock.json       # Dependency lock file
├── 📄 .gitignore              # Git ignore rules
├── 📄 CIVICFIX_README.md      # Detailed project documentation
├── 📄 SETUP_GUIDE.txt         # Quick setup instructions
└── 📄 PROJECT_STRUCTURE.md    # This file
```

## 📑 File Descriptions

### HTML Pages

#### `index.html` - Landing Page
- Hero section with call-to-action
- Features showcase (6 feature cards)
- How It Works section (4-step process)
- Call-to-action section
- Footer with links

#### `auth.html` - Authentication
- Dual-form layout (sign in / sign up)
- Email/password authentication
- Role selection (User/Admin)
- Form validation and error handling
- Visual split-screen design

#### `user.html` - User Dashboard
- Welcome card with user stats
- Report issue form with AI integration
- My Reports section with filters
- GPS location picker
- Photo upload functionality
- Real-time report tracking

#### `admin.html` - Admin Dashboard
- Overview statistics
- Most affected areas
- Issue categories breakdown
- Recent pending issues list
- All issues table with search/filter
- Analytics with charts
- Issue management modal

#### `map.html` - Interactive Map
- Google Maps integration
- Color-coded issue markers
- Category and status filters
- Distance filter
- Info windows with issue details
- Legend for marker colors
- Responsive sidebar

### CSS Modules

#### `main.css` - Core Styles
- CSS custom properties (theme variables)
- Dark mode support
- Typography system
- Button styles
- Form components
- Status badges
- Modal components
- Loading states
- Utility classes
- Animations

#### `landing.css` - Landing Page
- Header with navigation
- Hero section with gradient text
- Floating cards animation
- Features grid layout
- Step-by-step process
- CTA section with gradient background
- Footer layout
- Mobile responsive navigation

#### `auth.css` - Authentication Page
- Split-screen layout
- Form styling
- Visual side panel with gradients
- Statistics display
- Mobile-first responsive design

#### `dashboard.css` - Dashboard Layout
- Sidebar navigation
- Top bar with mobile menu
- Stats grid
- Quick actions
- Report form layout
- File upload styling
- AI result display
- Reports container
- Filter tabs
- Mobile responsive sidebar

#### `map.css` - Map Page
- Map container layout
- Sidebar filters
- Info window styling
- Legend component
- Custom Google Maps styling
- Mobile responsive filters

#### `admin.css` - Admin Styles
- Admin badge styling
- Enhanced stat cards
- Area list
- Category charts
- Recent issues list
- Priority indicators
- Issues table
- Analytics grid
- Breakdown components
- Issue management modal

### JavaScript Modules

#### `firebase-config.js` - Firebase Setup
- Initialize Firebase app
- Export auth, firestore, storage instances
- Configuration management

#### `theme.js` - Theme Management
- Dark/light mode toggle
- System preference detection
- Theme persistence (localStorage)
- Dynamic icon switching

#### `landing.js` - Landing Interactions
- Mobile menu toggle
- Smooth scroll navigation
- Intersection observer for animations
- Feature card animations

#### `auth.js` - Authentication Logic
- Sign in functionality
- Sign up with validation
- Password matching
- Role-based routing
- Error message handling
- Firebase auth integration

#### `user-dashboard.js` - User Features
- User data loading
- Report submission
- GPS location capture
- Photo upload to Firebase Storage
- AI classification (Gemini API)
- AI summary generation
- Report listing with filters
- Real-time updates (Firestore snapshots)
- Report detail modal
- Statistics calculation

#### `admin-dashboard.js` - Admin Features
- Admin role verification
- Load all issues
- Dashboard statistics
- Affected areas analysis
- Category distribution charts
- Recent issues tracking
- Issues table with search
- Status updates
- Admin remarks
- Analytics calculations
- Resolution time tracking

#### `map.js` - Map Integration
- Google Maps initialization
- Marker creation with custom colors
- Info window display
- Filter functionality
- Distance calculations
- Map style customization (dark mode)
- Marker clustering
- Issue detail modal

## 🎨 Design System

### Color Palette
```css
Primary: #2563eb (Blue)
Secondary: #10b981 (Green)
Accent: #8b5cf6 (Purple)
Warning: #f59e0b (Amber)
Error: #ef4444 (Red)
```

### Typography
- Font Family: System fonts (-apple-system, BlinkMacSystemFont, etc.)
- Sizes: 0.75rem to 3.5rem (responsive)
- Weights: 400 (normal), 500 (medium), 600 (semibold), 700 (bold)

### Spacing Scale
- 0.25rem, 0.5rem, 0.75rem, 1rem, 1.5rem, 2rem, 3rem, 4rem, 6rem

### Border Radius
- sm: 0.375rem
- md: 0.5rem
- lg: 0.75rem
- xl: 1rem
- full: 9999px

### Shadows
- sm: Subtle elevation
- md: Standard cards
- lg: Elevated components
- xl: Modals and overlays

## 🔥 Firebase Collections

### `users`
```
{
  id: userId (document ID),
  name: string,
  email: string,
  role: "user" | "admin",
  createdAt: timestamp,
  profileComplete: boolean
}
```

### `issues`
```
{
  id: issueId (document ID),
  userId: string,
  title: string,
  description: string,
  category: string,
  priority: "low" | "medium" | "high" | "critical",
  location: string,
  latitude: number,
  longitude: number,
  photoURL: string | null,
  aiSummary: string,
  status: "pending" | "in-progress" | "resolved",
  createdAt: timestamp,
  updatedAt: timestamp,
  resolvedAt: timestamp | null,
  adminRemarks: string | null
}
```

## 🔌 API Integrations

### Firebase
- **Authentication**: Email/Password
- **Firestore**: Real-time database
- **Storage**: Image uploads

### Google Maps
- **Maps JavaScript API**: Map rendering
- **Geocoding API**: Address lookup

### Google Gemini
- **Generative AI**: Issue classification
- **Text Generation**: AI summaries

## 📱 Responsive Breakpoints

- **Mobile**: < 480px
- **Tablet**: 481px - 768px
- **Desktop**: 769px - 1024px
- **Large Desktop**: > 1024px

## 🎯 Key Features by Page

### Landing Page
✓ Hero with gradient text
✓ 6 feature cards
✓ 4-step process
✓ Smooth animations
✓ Dark mode support

### Auth Page
✓ Sign in/sign up toggle
✓ Role selection
✓ Email validation
✓ Password strength check
✓ Error handling

### User Dashboard
✓ Report submission
✓ AI categorization
✓ GPS location
✓ Photo upload
✓ Real-time tracking
✓ Status filters

### Admin Dashboard
✓ All issues view
✓ Status management
✓ Admin remarks
✓ Analytics
✓ Search & filter
✓ Resolution tracking

### Map View
✓ Interactive markers
✓ Category colors
✓ Info windows
✓ Filter sidebar
✓ Distance filter
✓ Legend

## 🚀 Performance Optimizations

- ✓ Lazy loading images
- ✓ Efficient Firestore queries
- ✓ Real-time listeners cleanup
- ✓ Debounced search
- ✓ CSS animations (GPU-accelerated)
- ✓ Minimal JavaScript bundle
- ✓ CDN-hosted libraries

## 🔒 Security Features

- ✓ Firestore security rules
- ✓ Storage security rules
- ✓ Role-based access control
- ✓ Input validation
- ✓ XSS prevention
- ✓ API key restrictions

## 📦 Dependencies

### Development
- `http-server`: Local development server

### Runtime (CDN)
- Firebase SDK v10.7.1
- Google Maps JavaScript API
- Google Fonts (system fonts)

## 🛠️ Build & Deploy

No build process required! This is a pure vanilla JavaScript application.

### Local Development
```bash
npm start
```

### Production Deploy
```bash
firebase deploy
```

---

**Last Updated**: January 2024  
**Version**: 1.0.0  
**Status**: Production Ready ✅
