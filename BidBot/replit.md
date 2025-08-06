# Discord Auction Bot

## Overview
A Discord bot designed for bidding and auction management with ticket-based channels. The bot facilitates auction creation, bidding processes, and transaction management with manual winner selection.

## Features
- **Dashboard Interface**: Web-based control panel for all bot management
- **Panel Customization**: Create and customize auction/ticket panels with live preview
- **Embed Designer**: Visual editor for Discord embeds with templates and fields
- **Role Management**: Configure automated role assignments and permissions
- **Real-time Monitoring**: Track active auctions and system status
- Ticket creation with custom auction forms
- Dynamic channel creation for auctions
- Role-based permissions (@bidders, admins)
- Customizable auction timers (10min, etc.)
- Manual winner selection by admins
- Private transaction channels for winners
- Comprehensive logging system
- Railway deployment optimized

## Architecture
- Node.js Discord bot using discord.js
- SQLite database for data persistence
- Express.js for health checks and webhook endpoints
- Role-based permission system
- Event-driven auction state management

## User Preferences
- Manual winner selection by auction maker (not automatic bid evaluation)
- Custom auction items and descriptions
- Admin-controlled auction timing
- Railway deployment target
- Clean red visual theme
- Business-appropriate interface without childish or role-play elements

## Recent Changes
- **Dashboard Implementation (August 2025)**:
  - Built comprehensive web dashboard with React + TypeScript
  - Panel Configuration system for customizing auction/ticket panels
  - Embed Template designer for custom Discord embeds
  - Role Management interface for automated role assignments
  - Guild Settings page for bot configuration
  - Auction Monitor for real-time auction tracking
  - Responsive design with dark/light mode support
  - Full CRUD operations with real-time updates
  - Integration with existing SQLite database structure
- **Security Enhancements (Jan 2025)**:
  - Implemented comprehensive security validation system
  - Added rate limiting for bidding (10 bids/minute) and auction creation (5/5 minutes)
  - Enhanced bid validation with minimum bid requirements and realistic limits
  - Added abuse pattern detection for rapid bidding and bid sniping
  - Role-based bidding restrictions (requires bidder role or admin permissions)
  - Comprehensive audit logging for all security events
- **Improved /selectwinner Command**:
  - Simplified to only require @user parameter (works in current auction channel)
  - Automatically detects highest bid from selected user
  - Validates winner actually placed bids in the auction
  - Prevents duplicate winner selection
- **Enhanced Bidding System**:
  - Stricter bid format validation (exact number format only)
  - Real-time auction end time checking
  - Pause/resume detection with appropriate reactions
  - Automatic error message cleanup after 5-10 seconds
- **Transcript and Channel Management Updates (Aug 2025)**:
  - Added designated transcript channel (1392862909243326496) for automatic transcript delivery
  - Removed bid confirmation reactions (✅) for cleaner auction experience
  - Modified auction channel deletion workflow: channels only deleted after transcript completion
  - Added post-transcript auction channel deletion option with dedicated button interface
  - Enhanced transaction workflow with proper auction channel lifecycle management
  - Added timer extension chat restoration: @bidders role can chat again when auction timers are extended
- **Visual Enhancement Update (Aug 2025)**:
  - Completely redesigned embed layouts with clean, minimalist formatting
  - Implemented letter-spaced font styling (L I V E   A U C T I O N) for titles and field names
  - Removed markdown headers in favor of proper Discord font formatting with **bold** text
  - Clean emoji usage with single emojis integrated naturally into content
  - Enhanced typography with letter spacing and proper visual hierarchy
  - Improved color scheme: vibrant orange (#FF6B35), bright red (#FF0000), gold (#FFD700)
  - Streamlined descriptions with clear, concise messaging
  - Professional button styling with clean labels
  - Simplified footer text with essential information only
  - Modern, clean aesthetic with proper font styling avoiding childish appearance
- **Fixed Critical Issues**:
  - Resolved variable redeclaration errors in commands.js
  - Added missing getBidsForUser database helper
  - Enhanced transcript feature (transaction channels only)
  - Improved slowmode implementation for all auction channels

## Development Status
- [x] Initial bot setup and configuration
- [x] Database schema design  
- [x] Ticket creation system
- [x] Channel management
- [x] Auction timer system
- [x] Bidding mechanics
- [x] Winner selection interface
- [x] Transaction channel creation
- [x] Logging system
- [x] Railway deployment configuration
- [x] Slash commands implementation
- [x] Permission system setup
- [x] Health monitoring endpoints
- [x] **Web Dashboard Implementation**
  - [x] React + TypeScript frontend
  - [x] Express API backend integration
  - [x] Panel configuration management
  - [x] Embed template system
  - [x] Role management interface
  - [x] Guild settings configuration
  - [x] Auction monitoring dashboard
  - [x] Responsive UI with dark/light themes
  - [x] Real-time data synchronization

## Dashboard Access
- **URL**: `http://localhost:3000/dashboard` (development)
- **Features**: Complete bot management interface
- **Authentication**: Currently demo mode with mock guild ID
- **Database**: Integrated with existing SQLite schema

## API Endpoints (Fully Functional)
All endpoints are working and tested:
- **Panel Configurations**: GET/POST/PUT/DELETE `/api/dashboard-config*`
- **Embed Templates**: GET/POST/PUT/DELETE `/api/embed-template*`
- **Role Management**: GET/POST/PUT/DELETE `/api/role-config*`
- **Guild Settings**: GET/PUT `/api/guild-settings/:guildId`
- **Auction Monitoring**: GET `/api/auctions/:guildId`, `/api/active-auctions/:guildId`

## Testing Status
- ✅ SQLite database tables created and initialized
- ✅ All API endpoints functional and tested with curl
- ✅ CRUD operations working for all data models
- ✅ Server running on port 3000 with dashboard route
- ✅ Sample data created successfully
- 🔄 Frontend React components created (needs Discord OAuth for full functionality)
- 🔄 Production build setup (Vite configuration present)