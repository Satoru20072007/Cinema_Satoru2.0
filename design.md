# Satoru Bot Manager - Mobile App Design

## Overview
A premium SSS-tier Telegram bot management application with AI chat, interactive games, admin dashboards, and automated posting capabilities.

## Screen List

1. **Home/Dashboard** - Main hub with quick stats and shortcuts
2. **AI Chat** - Real-time chat interface with Gemini AI
3. **Games Hub** - Interactive games (Akinator, Quiz, Trivia)
4. **Admin Dashboard** - Bot statistics, user management, settings
5. **Auto-Posting** - Schedule and manage automated posts with timer
6. **Broadcast** - Send messages to all users
7. **Settings** - Bot configuration, API keys, preferences
8. **User Profile** - Admin profile and account management

## Primary Content and Functionality

### Home/Dashboard
- **Content**: Quick stats (active users, messages sent, games played)
- **Functionality**: 
  - Navigation cards to all main features
  - Recent activity feed
  - Quick action buttons
  - Bot status indicator

### AI Chat
- **Content**: Conversation interface with message history
- **Functionality**:
  - Real-time chat with Gemini AI
  - Conversation memory (last 20 messages)
  - Clear history option
  - Typing indicators
  - Message timestamps

### Games Hub
- **Content**: Game selection cards
- **Functionality**:
  - Akinator (Guess the character)
  - Quiz Mode (Multiple choice questions)
  - Trivia Challenge
  - Score tracking
  - Leaderboard

### Admin Dashboard
- **Content**: 
  - User statistics and analytics
  - Bot performance metrics
  - Active sessions
  - Message logs
- **Functionality**:
  - View detailed statistics
  - Export data
  - Manage users
  - View bot logs

### Auto-Posting
- **Content**:
  - List of scheduled posts
  - Timer interface
  - Post content editor
- **Functionality**:
  - Schedule posts with date/time
  - Set recurring posts
  - Timer countdown
  - Edit/delete posts
  - Broadcast to all users

### Broadcast
- **Content**: Message composer
- **Functionality**:
  - Write and format messages
  - Select recipient groups
  - Send immediately or schedule
  - Delivery confirmation

### Settings
- **Content**: Configuration options
- **Functionality**:
  - Bot token management
  - API key configuration
  - Theme selection (light/dark)
  - Notification preferences
  - Language selection

## Key User Flows

### Flow 1: Chat with AI
1. User opens app → Home screen
2. Taps "Chat" card → AI Chat screen
3. Types message → Sends
4. AI responds with Gemini model
5. Conversation continues with memory
6. User can clear history anytime

### Flow 2: Play a Game
1. User taps "Games" → Games Hub
2. Selects game (Akinator/Quiz/Trivia)
3. Game starts with first question
4. User answers questions
5. Score is calculated and saved
6. Option to play again or return to hub

### Flow 3: Schedule Auto-Post
1. User taps "Auto-Posting" → Auto-Posting screen
2. Taps "New Post" button
3. Enters post content and date/time
4. Sets timer (optional)
5. Confirms scheduling
6. Post appears in scheduled list
7. Timer counts down to posting time

### Flow 4: View Dashboard
1. User taps "Dashboard" → Admin Dashboard
2. Views statistics and metrics
3. Can drill down into specific data
4. Export reports if needed

## Color Choices

### Primary Brand Colors
- **Primary**: `#0a7ea4` (Professional Blue) - Main actions and highlights
- **Secondary**: `#FF6B6B` (Vibrant Red) - Alerts and important actions
- **Accent**: `#4ECDC4` (Teal) - Interactive elements and games

### Semantic Colors
- **Background**: `#ffffff` (Light) / `#151718` (Dark)
- **Surface**: `#f5f5f5` (Light) / `#1e2022` (Dark)
- **Foreground**: `#11181C` (Light) / `#ECEDEE` (Dark)
- **Muted**: `#687076` (Light) / `#9BA1A6` (Dark)
- **Success**: `#22C55E` (Green)
- **Warning**: `#F59E0B` (Amber)
- **Error**: `#EF4444` (Red)

## Design Principles

1. **Mobile-First**: Optimized for portrait orientation and one-handed usage
2. **iOS-Native Feel**: Follows Apple Human Interface Guidelines
3. **Accessibility**: High contrast, readable fonts, clear interactions
4. **Performance**: Smooth animations, fast load times
5. **Clarity**: Clear information hierarchy and navigation
6. **Feedback**: Visual and haptic feedback for all interactions

## Typography

- **Headings**: SF Pro Display (iOS) / System Font (Android)
- **Body**: SF Pro Text (iOS) / System Font (Android)
- **Monospace**: SF Mono for code/tokens

## Interactive Elements

- **Buttons**: Rounded corners (12px), shadow on surface
- **Cards**: Subtle shadow, border on dark mode
- **Lists**: Smooth scrolling, pull-to-refresh
- **Forms**: Clear labels, inline validation
- **Games**: Large touch targets, haptic feedback

## Animations

- **Transitions**: 250ms ease-in-out
- **Press Feedback**: 0.97 scale with 80ms duration
- **Loading**: Subtle spinner animation
- **Success**: Checkmark animation with haptic feedback

## Navigation Structure

```
Root
├── Home (Dashboard)
├── AI Chat
├── Games Hub
│   ├── Akinator
│   ├── Quiz
│   └── Trivia
├── Admin Dashboard
├── Auto-Posting
├── Broadcast
├── Settings
└── Profile
```

## Accessibility

- Minimum touch target: 44x44 points
- Color contrast ratio: 4.5:1 for text
- VoiceOver support
- TalkBack support
- Readable fonts (minimum 16pt for body text)
