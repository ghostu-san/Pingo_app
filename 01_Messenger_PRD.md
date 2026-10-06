# Messenger Mobile App --- Product Requirements Document

**Document:** PRD\
**Platform:** Android only\
**Frontend:** React Native + Expo + TypeScript\
**Backend:** Supabase\
**Design direction:** Playful editorial UI, dark surfaces, soft pastel
cards, bold typography, illustrated elements, expressive message
bubbles, smooth motion.

## 1. Product Vision

Build a modern Android messenger that feels more like a designed social
product than a generic chat clone.

The visual language is inspired by the supplied concept board: - Deep
charcoal/black foundations - Pastel yellow, lavender, coral, mint, cyan
and purple accents - Rounded cards with strong visual hierarchy -
Hand-drawn/illustrated stickers and empty states - Large typography for
important states - Compact information-dense chat lists - Motion used to
make navigation and communication feel alive

The app should remain fast and practical. Pretty pixels are allowed.
Making the phone sound like a jet engine is not.

## 2. Goals

### Primary goals

1.  Real-time one-to-one messaging.
2.  Fast chat list and conversation loading.
3.  Reliable message delivery and synchronization.
4.  Image, video, file, audio and location sharing.
5.  Typing, online presence, read receipts and message reactions.
6.  Voice and video call UI foundations.
7.  Stories/status feature.
8.  Search across users, chats and messages.
9.  Strong Android performance, including mid-range devices.
10. A coherent motion system across the entire app.

### Non-goals for V1

-   iOS support
-   Desktop/web client
-   End-to-end encryption implementation
-   Public social feed
-   Large community/channel system
-   Payments
-   Complex AI assistant features

E2EE should be treated as a future architecture track rather than
pretending a normal Supabase RLS setup magically makes messages
end-to-end encrypted.

## 3. Target Users

Primary: - Students - Friends and small social groups - Clubs and
college groups - Small teams

Expected usage: - Frequent short messages - Media-heavy conversations -
Group chats - Voice notes - Quick reactions - Sharing documents and
links

## 4. Core Navigation

Bottom navigation:

1.  **Chats**
2.  **Calls**
3.  **People**
4.  **Settings**

Secondary surfaces: - Stories - Search - New chat - Conversation - Media
picker - Profile - Group information - Shared media/files - Notification
preferences

## 5. Screen Requirements

### 5.1 Splash / Onboarding

Requirements: - Illustrated messenger artwork - App name/logo - Short
tagline - Get Started CTA - Login/signup path - Smooth entrance
animation

Visual: - Dark background - Large illustrated focal object - Yellow
primary CTA - Small decorative doodles

### 5.2 Authentication

Support: - Email/password - Email OTP or magic link if desired - Google
sign-in as a later provider

Fields: - Email - Password - Display name during registration

States: - Loading - Invalid credentials - Email verification - Network
error - Session restored

### 5.3 Chats

Header: - "Chats" - Search button/input - New chat button -
Profile/avatar action

Story row: - Your Story - Friends' stories - Unseen indicator

Chat list: - Avatar - Online indicator - Name - Last message preview -
Timestamp - Unread count - Muted indicator - Pinned indicator

Interactions: - Tap → open conversation - Swipe → archive/delete/mute
actions - Long press → selection mode - Pull to refresh only when useful

### 5.4 Conversation

Header: - Back - Avatar - Name - Online/last seen - Voice call - Video
call - More

Message area: - Incoming bubble - Outgoing bubble - Timestamp - Delivery
status - Read status - Reactions - Reply preview - Media cards - File
cards - Voice-message waveform

Composer: - Attachment button - Text input - Emoji/sticker action -
Voice-record button - Send button

Composer behavior: - Empty → microphone button - Text entered → send
button - Recording → dedicated recording state

### 5.5 Attachment Sheet

Grid of large colorful actions: - Gallery - Camera - File - Audio -
Location - Contact - Poll - Reminder - Sticker

Each tile gets its own accent color and icon.

### 5.6 Voice Message

Requirements: - Hold-to-record - Slide to cancel - Lock recording
gesture - Pause/resume - Waveform - Duration - Playback speed - Delete
before send

### 5.7 Stories

Requirements: - Create story - Image/video story - Text story - Story
viewer - Seen/unseen state - Story expiration - Viewer list

### 5.8 Calls

Tabs: - All - Missed - Voice - Video

Rows: - Contact - Incoming/outgoing/missed - Timestamp - Call type -
Call action

V1 can provide call history and call UI while the actual media transport
is implemented separately.

### 5.9 People

Features: - Search users - Suggested contacts - Recent contacts - Add
contact - Open profile - Start chat

### 5.10 Profile

Show: - Avatar - Display name - Username - Status - Bio - Shared media -
Shared links - Shared files

Actions: - Edit profile - Mute - Block - Report

### 5.11 Settings

Sections: - Account - Privacy - Notifications - Appearance - Data &
Storage - Chat settings - Security - Blocked users - Help & Support

## 6. Messaging Features

### V1

-   Text messages
-   Images
-   Videos
-   Files
-   Voice notes
-   Reactions
-   Reply
-   Delete
-   Edit
-   Forward
-   Read receipts
-   Typing indicator
-   Online presence
-   Unread counts
-   Message search

### V1.1

-   Stories
-   Group chats
-   Polls
-   Location sharing
-   Link previews

### Future

-   End-to-end encryption
-   Disappearing messages
-   Scheduled messages
-   Message translation
-   AI-assisted features
-   Multi-device session management

## 7. Group Chat

Group requirements: - Group name - Group avatar - Members -
Admin/moderator roles - Add/remove members - Leave group - Group mute -
Mention support - Reply/reactions - Group media/files

Roles: - Owner - Admin - Member

## 8. Visual Design System

### Colors

Suggested base: - Background: #111111 - Elevated surface: #1C1C1E -
Primary yellow: #FFD84D - Lavender: #8D7CFF - Coral: #FF6F61 - Mint:
#C9E4D0 - Cyan: #76D7EA - Text primary: #F7F7F7 - Text secondary:
#A8A8A8

Do not hard-code colors throughout components. Use a theme token system.

### Typography

-   Large display headers
-   Bold section titles
-   Medium body text
-   Compact metadata
-   High contrast timestamps

### Shape language

-   18--28 px card radius
-   14--20 px message bubble radius
-   Circular avatars
-   Soft shadows only where useful
-   Avoid excessive borders

## 9. Component Architecture

Recommended structure:

``` text
src/
  app/
  components/
    ui/
    chat/
    message/
    media/
    stories/
    calls/
  features/
    auth/
    chats/
    messaging/
    profile/
    settings/
  hooks/
  lib/
    supabase/
  services/
  store/
  theme/
  utils/
  types/
```

Use feature-based modules instead of one enormous components folder.
Humanity has suffered enough from 4,000-line files.

## 10. State Management

Separate: - Server state - UI state - Session/auth state - Draft state -
Temporary recording state

Recommended: - TanStack Query for server/cache state - Zustand or
equivalent lightweight store for local UI state - Supabase Realtime for
live events

Avoid putting every database record into one global store.

## 11. Accessibility

Required: - Minimum practical touch target around 44--48 dp -
Screen-reader labels - Sufficient contrast - Reduced-motion option -
Avoid communicating state only through color - Large-text
compatibility - Haptic feedback must never be the only feedback

## 12. Offline / Poor Network Behavior

The app should: - Show cached conversations - Preserve unsent drafts -
Queue outgoing messages - Display sending state - Retry failed
messages - Prevent duplicate sends with client-generated IDs - Recover
subscriptions after network reconnection

## 13. Notifications

Android push notifications: - New message - Mention - Reaction - Call
event - Story interaction

Notification should deep-link directly into the relevant conversation.

Never include sensitive message content in notification payloads if the
user has disabled previews.

## 14. Security Requirements

-   Supabase Row Level Security on all user-owned data
-   Never ship service-role credentials in the app
-   Validate membership before accessing group resources
-   Private storage buckets for private media
-   Signed URLs where appropriate
-   Rate-limit abuse-prone operations
-   Validate file size/type
-   Block/report system
-   Server-side authorization for privileged operations

## 15. Performance Acceptance Criteria

Target: - Smooth 60 FPS interaction on mid-range Android devices - No
unnecessary rerenders in chat lists - Virtualized message lists -
Thumbnail-first media loading - Lazy loading for large media -
Pagination for chats/messages - Avoid large JSON payloads - Avoid
layout-heavy animations - Avoid rendering hundreds of animated
components simultaneously

## 16. Analytics

Track only useful product events: - signup_completed - chat_opened -
message_sent - message_failed - attachment_sent - voice_message_sent -
story_created - call_started - search_used - notification_opened

Do not log message bodies, passwords, access tokens or private media
URLs.

## 17. Testing

### Unit

-   Message formatting
-   Validation
-   State transitions
-   Date formatting

### Integration

-   Auth
-   Sending
-   Realtime updates
-   Uploads
-   Read receipts
-   Offline retry

### UI

-   Login
-   Chat list
-   Conversation
-   Composer
-   Attachment sheet
-   Recording
-   Story viewer

### Device testing

Minimum: - Android emulator - Low/mid-range physical Android device -
High-refresh Android device - Slow network - Airplane mode -
Background/resume - Rotation behavior if supported

## 18. Definition of Done

A feature is complete only when: - UI works - Loading/error/empty states
exist - Offline behavior is considered - RLS/security is tested -
Realtime behavior is tested where applicable - Animations are smooth -
Android back gesture works - Accessibility labels exist - Performance is
acceptable - No debug credentials are committed
