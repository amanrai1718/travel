# 🏛️ CivicFix - Civic Issue Reporting Platform

<div align="center">

![CivicFix Banner](https://img.shields.io/badge/CivicFix-Fix%20Your%20City-blue?style=for-the-badge)
![Version](https://img.shields.io/badge/version-1.0.0-green?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-orange?style=for-the-badge)

**Fix Your City. One Issue at a Time.**

A modern, production-ready civic issue reporting web platform that enables citizens to report local civic issues, track their status, and visualize problems geographically.

[🚀 Quick Start](#-quick-start) • [📖 Documentation](#-documentation) • [🎯 Features](#-features) • [🛠️ Tech Stack](#️-tech-stack)

</div>

---

## 📸 Screenshots

**Landing Page**
- Modern hero section with gradient text
- Feature showcase with smooth animations
- Clear call-to-action buttons

**User Dashboard**
- Report issues with AI-powered categorization
- Track all your submissions in real-time
- GPS location and photo upload

**Admin Dashboard**
- Comprehensive analytics and statistics
- Manage all issues with status updates
- Add admin remarks and track resolution

**Interactive Map**
- Color-coded markers by category
- Filter by status, category, and distance
- Detailed info windows

---

## 🎯 Features

### 🗺️ **Map-Based Reporting**
Report issues with precise GPS location. Visualize problems geographically and see what's happening in your neighborhood.

### 🤖 **AI-Powered Classification**
Google Gemini AI automatically categorizes your issue (roads, water, electricity, garbage, safety, parks) and generates intelligent summaries.

### ⚡ **Real-Time Tracking**
Track your reports from submission to resolution. Get instant updates when the status changes via Firestore real-time listeners.

### 📊 **Admin Dashboard**
Government officials can monitor, verify, and resolve complaints efficiently with comprehensive analytics and management tools.

### 📸 **Photo Evidence**
Upload photos to document issues clearly. Visual evidence helps expedite resolution.

### 🔒 **Secure & Private**
Enterprise-grade security with Firebase Authentication, role-based access control, and proper security rules.

### 🌙 **Dark Mode**
System-aware theme switching with manual override. Smooth transitions and persistent preferences.

### 📱 **Mobile-First**
Fully responsive design that works seamlessly on all devices from mobile to desktop.

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript (ES6+) |
| **Backend** | Firebase (Auth, Firestore, Storage) |
| **Maps** | Google Maps JavaScript API |
| **AI** | Google Gemini API |
| **Design** | Modern, minimal, government-grade UI |
| **Hosting** | Firebase Hosting / Any static host |

**Why Vanilla JavaScript?**
- ✅ Zero build process
- ✅ Faster load times
- ✅ No framework overhead
- ✅ Easy to understand and maintain
- ✅ Works everywhere
- ✅ Future-proof

---

## 🚀 Quick Start

### Prerequisites
- Firebase account (free tier works)
- Google Cloud Platform account (for Maps & Gemini)
- A web server (local or hosted)

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd civicfix
```

2. **Install dependencies (optional)**
```bash
npm install
```

3. **Configure Firebase**
   - Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
   - Enable Authentication (Email/Password)
   - Enable Firestore Database
   - Enable Storage
   - Copy your config to `js/firebase-config.js`

4. **Configure Google Maps**
   - Enable Maps JavaScript API & Geocoding API
   - Create an API key
   - Add to `map.html` and `js/user-dashboard.js`

5. **Configure Gemini AI**
   - Get API key from [makersuite.google.com](https://makersuite.google.com/app/apikey)
   - Add to `js/user-dashboard.js`

6. **Run locally**
```bash
npm start
# or
python -m http.server 8000
```

7. **Open in browser**
```
http://localhost:8000
```

For detailed setup instructions, see [SETUP_GUIDE.txt](SETUP_GUIDE.txt)

---

## 📖 Documentation

- 📘 [Complete Setup Guide](SETUP_GUIDE.txt) - Step-by-step configuration
- 📗 [Detailed Documentation](CIVICFIX_README.md) - Full project documentation
- 📙 [Project Structure](PROJECT_STRUCTURE.md) - File organization and architecture

---

## 📁 Project Structure

```
civicfix/
├── index.html           # Landing page
├── auth.html            # Authentication
├── user.html            # User dashboard
├── admin.html           # Admin dashboard
├── map.html             # Interactive map
├── css/                 # Stylesheets
│   ├── main.css
│   ├── landing.css
│   ├── auth.css
│   ├── dashboard.css
│   ├── map.css
│   └── admin.css
└── js/                  # JavaScript modules
    ├── firebase-config.js
    ├── theme.js
    ├── landing.js
    ├── auth.js
    ├── user-dashboard.js
    ├── admin-dashboard.js
    └── map.js
```

---

## 🎨 Design Philosophy

- **Minimal**: Clean, uncluttered interface
- **Modern**: Contemporary design patterns
- **Government-Grade**: Professional and trustworthy
- **Accessible**: WCAG compliant, keyboard navigation
- **Responsive**: Mobile-first approach
- **Fast**: Optimized for performance

---

## 🔐 Security

- ✅ Firestore security rules for data protection
- ✅ Storage rules for file uploads
- ✅ Role-based access control (User/Admin)
- ✅ Input validation and sanitization
- ✅ XSS prevention
- ✅ API key restrictions by domain

---

## 📊 Database Schema

### Users Collection
```javascript
{
  name: "John Doe",
  email: "john@example.com",
  role: "user" | "admin",
  createdAt: timestamp
}
```

### Issues Collection
```javascript
{
  userId: string,
  title: string,
  description: string,
  category: string,
  priority: string,
  location: string,
  latitude: number,
  longitude: number,
  photoURL: string,
  aiSummary: string,
  status: "pending" | "in-progress" | "resolved",
  createdAt: timestamp,
  adminRemarks: string
}
```

---

## 🚦 Usage

### For Citizens
1. Sign up with email and password
2. Navigate to "Report Issue"
3. Fill in details and upload photo
4. Allow location access
5. Submit and track in "My Reports"

### For Government Officials
1. Sign up with "Admin" role
2. Access Admin Dashboard
3. View all reported issues
4. Update status and add remarks
5. Monitor analytics

---

## 🌟 Key Highlights

- ✨ **Production Ready** - No placeholders, fully functional
- 🎯 **Hackathon Grade** - Built for competitions
- 🚀 **Easy Deploy** - Works on any static host
- 📱 **PWA Ready** - Can be converted to Progressive Web App
- 🌍 **Scalable** - Firebase handles growth automatically
- 💰 **Cost Effective** - Free tier supports thousands of users

---

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 🙏 Acknowledgments

- Firebase for backend infrastructure
- Google Maps for mapping services
- Google Gemini for AI capabilities
- The open-source community

---

## 📞 Support

For questions, issues, or feature requests:
- 📧 Open an issue on GitHub
- 📖 Check the [documentation](CIVICFIX_README.md)
- 💬 Read the [setup guide](SETUP_GUIDE.txt)

---

## 🗺️ Roadmap

- [ ] Email notifications
- [ ] Push notifications (PWA)
- [ ] Multi-language support
- [ ] Export reports (PDF/CSV)
- [ ] Voting system
- [ ] Comments on issues
- [ ] Mobile apps (React Native)

---

<div align="center">

**Built with ❤️ for better communities**

⭐ Star this repo if you found it helpful!

</div>
