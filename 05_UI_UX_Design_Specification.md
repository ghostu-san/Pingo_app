# Messenger App --- UI/UX Design Specification

## 1. Design Direction

The messenger should feel **editorial, expressive, playful, and
premium**, rather than like a WhatsApp clone wearing a different shirt.

Reference qualities from the concept art: - Dark charcoal foundation -
Pastel yellow, lavender, coral, mint and cyan accents - Large bold
typography - Rounded cards - Illustrated stickers and character
artwork - Strong visual hierarchy - Layered cards and panels - Friendly
micro-interactions - High contrast without looking sterile

The design should work as a coherent system, not as a collection of
individually pretty screens.

------------------------------------------------------------------------

# 2. Design Principles

### 2.1 Communication first

Messages remain the visual priority.

Decorative elements should never compete with: - Sender - Message
content - Timestamp - Delivery/read state - Composer

### 2.2 One strong focal point

Each screen should have one dominant visual element.

Examples: - Chats → conversation list - Conversation → message stream -
Profile → avatar/profile identity - Stories → story content - Settings →
profile + grouped controls

### 2.3 Expressive but restrained

Use illustrations, stickers and colorful cards to create personality.

Do not: - Put gradients everywhere - Animate everything - Add shadows to
every component - Turn every button into a neon nightclub

### 2.4 Motion communicates state

Animation should tell the user: - Something appeared - Something
changed - Something was sent - Something is loading - Something was
selected - Something can be dragged

Animation should not exist merely because the developer discovered
`withSpring()`.

------------------------------------------------------------------------

# 3. Color System

## Base

``` text
Background          #111111
Surface             #1A1A1C
Surface Elevated    #242426
Surface Soft        #2D2D30

Text Primary        #F7F7F7
Text Secondary      #A9A9AE
Text Muted          #77777D
Divider             #343438
```

## Accent palette

``` text
Sun Yellow          #FFD84D
Lavender            #8D7CFF
Coral               #FF6F61
Mint                #C9E4D0
Cyan                #76D7EA
Peach               #FFB36B
Pink                #F58BAA
```

## Semantic colors

``` text
Success             #68D391
Warning             #F6C453
Error               #FF6868
Info                #76D7EA
```

Use semantic tokens rather than raw hex values inside components.

Example:

``` ts
colors.accent.primary
colors.surface.card
colors.text.primary
colors.status.error
```

------------------------------------------------------------------------

# 4. Typography

Recommended type hierarchy:

### Display

Used for: - Onboarding - Large page headers - Empty states

Characteristics: - Heavy - Large - Tight line height

### Heading

Used for: - Chats - Stories - Calls - Settings

### Body

Used for: - Messages - Descriptions - Settings labels

### Metadata

Used for: - Timestamps - Online status - File sizes - Read states

Metadata should be visually quiet.

------------------------------------------------------------------------

# 5. Spacing System

Use a 4 dp base grid.

``` text
4   micro
8   tight
12  compact
16  standard
20  comfortable
24  section
32  large
40  hero
48  major
```

Avoid random spacing values such as 13, 17, 23 and 29 unless the design
genuinely requires them.

------------------------------------------------------------------------

# 6. Radius System

``` text
8   small controls
12  inputs
16  buttons
20  message bubbles
24  cards
28  large panels
999 circular
```

The concept relies heavily on rounded geometry, but excessive rounding
can make every element look like a marshmallow.

------------------------------------------------------------------------

# 7. Iconography

Use one consistent icon family.

Requirements: - Rounded or slightly friendly geometry - Consistent
stroke weight - Filled variants for active navigation - 20--24 dp
standard icon size - 28--32 dp hero/action icons

Never mix five unrelated icon libraries.

------------------------------------------------------------------------

# 8. Navigation

Bottom navigation:

``` text
┌──────────────────────────────────┐
│                                  │
│          SCREEN CONTENT           │
│                                  │
├──────────────────────────────────┤
│  💬       📞       👥       ⚙    │
│ Chats    Calls    People   Settings│
└──────────────────────────────────┘
```

Active item: - Colored icon - Small indicator/background - Higher
contrast label

Recommended active accent: - Yellow or lavender depending on theme

Navigation should remain visually stable between screens.

------------------------------------------------------------------------

# 9. Chats Screen

## Header

``` text
Chats                         +  🔍
```

Use: - Large title - Search - New chat

Optional profile avatar at the left if the product direction requires
it.

## Stories

Horizontal scrolling row:

``` text
+       ◉       ◉       ◉       ◉
Add     Aryan   Simran  Rohan   OXO
Story
```

Unseen stories: - Accent ring

Seen: - Muted ring

## Chat rows

Each row:

``` text
┌──────────────────────────────────┐
│ ◉  Simran                 10:24  │
│    Haan bro, kal mil raha?   2   │
└──────────────────────────────────┘
```

Hierarchy: 1. Avatar 2. Name 3. Message preview 4. Timestamp 5. Unread
badge

Unread: - Stronger text - Accent badge

Muted: - Small muted icon

Pinned: - Small pin indicator

------------------------------------------------------------------------

# 10. Search UX

Search should expand into a dedicated search state.

### Search field

``` text
←  🔍 Search people or messages...
```

Search categories:

``` text
All     People     Messages     Media
```

Results should appear progressively.

Empty state: - Illustration - Short explanation - Suggested action

Example:

``` text
Nothing here yet.

Try searching for a name,
username or message.
```

------------------------------------------------------------------------

# 11. Conversation Screen

## Header

``` text
←  ◉ Simran                 📞  🎥  ⋮
      Online
```

Keep the header compact.

## Message bubbles

Incoming:

``` text
┌──────────────────────────┐
│ Heyy, kaisa chal raha?   │
│                   10:23  │
└──────────────────────────┘
```

Outgoing:

``` text
              ┌──────────────────────────┐
              │ Sab sahi bro 😭          │
              │                    ✓✓  │
              └──────────────────────────┘
```

Outgoing bubbles use the primary accent.

Incoming bubbles use elevated dark surface.

Do not make bubbles excessively wide.

Recommended maximum: - \~78% of screen width

------------------------------------------------------------------------

# 12. Message Grouping

Messages from the same sender within a short time window should visually
group together.

Example:

``` text
        ┌───────────────┐
        │ Hey           │
        └───────────────┘
        ┌───────────────┐
        │ You free?     │
        └───────────────┘
```

Only show full sender/avatar information when it adds context.

Group spacing: - Small between same-sender messages - Larger between
sender changes

------------------------------------------------------------------------

# 13. Message States

Every outgoing message should communicate:

``` text
Sending
  ↓
Sent
  ↓
Delivered
  ↓
Read
```

Visual system:

``` text
Sending      subtle clock
Sent         ✓
Delivered    ✓✓ muted
Read         ✓✓ accent
Failed       ! + Retry
```

Do not rely only on color.

------------------------------------------------------------------------

# 14. Reply UI

When replying:

``` text
┌──────────────────────────────────┐
│ Replying to Simran          ×    │
│ "Kal mil raha?"                  │
├──────────────────────────────────┤
│ Type a message...             🎤 │
└──────────────────────────────────┘
```

The reply preview should have: - Accent vertical line - Small sender
name - Truncated message - Close button

------------------------------------------------------------------------

# 15. Composer

Default:

``` text
┌──────────────────────────────────┐
│ +   Type a message...        🎤  │
└──────────────────────────────────┘
```

With text:

``` text
┌──────────────────────────────────┐
│ +   Haan bro, kal...         ➤  │
└──────────────────────────────────┘
```

Behavior: - Microphone → Send when text exists - Composer expands
vertically for multiline text - Attachment button remains accessible -
Keyboard should not cover the composer

------------------------------------------------------------------------

# 16. Attachment UI

Use a bottom sheet with colorful tiles.

``` text
┌──────────────────────────────────┐
│                                  │
│  Gallery    Camera      File     │
│    🖼️         📷         📄       │
│                                  │
│  Audio      Location    Contact  │
│    🎵         📍         👤       │
│                                  │
│  Poll       Reminder    Sticker  │
│    ☷          ⏰          ✨       │
└──────────────────────────────────┘
```

Each tile: - 64--72 dp - Distinct accent - Rounded square - Icon - Label

Do not use nine visually identical gray tiles.

------------------------------------------------------------------------

# 17. Media Messages

## Image

Image should: - Preserve aspect ratio - Have rounded corners - Show
upload/progress state - Open into full-screen viewer

## Video

Show: - Thumbnail - Play button - Duration

## File

``` text
┌──────────────────────────────────┐
│ 📄  DBMS_Notes.pdf               │
│     12.4 MB · PDF             ↓  │
└──────────────────────────────────┘
```

## Voice message

``` text
┌──────────────────────────────────┐
│ ▶  ▁▂▃▆▅▃▂▁▃▅▆▃▂   0:12        │
└──────────────────────────────────┘
```

Waveform should be visually simple.

------------------------------------------------------------------------

# 18. Voice Recording UX

Long press microphone:

``` text
┌──────────────────────────────────┐
│  🗑    Slide to cancel   0:04  ➤ │
└──────────────────────────────────┘
```

Locked recording: - Replace press-and-hold with persistent recording
controls

Recording screen should use: - Large waveform - Recording timer -
Pause - Cancel - Send

------------------------------------------------------------------------

# 19. Stories UX

Stories screen:

``` text
Stories                           +

◉ You       ◉ Aryan      ◉ Simran
Add Story
```

Story viewer: - Full-screen media - Progress indicators at top - User
identity - Close/back - Reply field at bottom

Gesture: - Tap left → previous - Tap right → next - Swipe down → close

------------------------------------------------------------------------

# 20. Profile UX

Hero section:

``` text
             ◉
          Vasu Mayyar

       Code. Fight. Repeat.

        [ Edit Profile ]
```

Tabs:

``` text
About     Media     Links     Files
```

Information cards: - Status - Bio - Phone - Shared media - Shared files

Keep profile content visually spacious.

------------------------------------------------------------------------

# 21. Calls UX

Call history:

``` text
Calls                         +  🔍

All   Missed   Voice   Video

◉  Simran                  📞
   Outgoing · 10:24 AM

◉  Aryan                   🎥
   Missed · 9:12 AM
```

Use semantic colors: - Missed → error - Incoming → neutral - Outgoing →
primary

------------------------------------------------------------------------

# 22. Settings UX

Profile header:

``` text
◉  Vasu Mayyar
   @vasu
```

Grouped cards:

``` text
ACCOUNT
┌────────────────────────────┐
│ 👤 Account              ›  │
│ 🔒 Privacy              ›  │
└────────────────────────────┘

APP
┌────────────────────────────┐
│ 🔔 Notifications         › │
│ 🎨 Appearance            › │
│ 💾 Data & Storage        › │
└────────────────────────────┘
```

Avoid turning Settings into one giant unbroken list.

------------------------------------------------------------------------

# 23. Empty States

Every major screen needs an intentional empty state.

### No chats

Use illustration +:

``` text
No conversations yet

Find someone and start
your first conversation.
```

CTA:

``` text
Start chatting →
```

### No calls

``` text
No calls yet

Your call history will appear here.
```

### No stories

``` text
Nothing new

Your friends haven't posted
anything yet.
```

------------------------------------------------------------------------

# 24. Loading States

Prefer skeleton UI.

Example chat skeleton:

``` text
◯  ━━━━━━━━━━━
   ━━━━━━━
```

Skeleton should preserve approximate final layout to reduce layout
jumps.

Avoid a giant spinner covering the entire screen for every network
request.

------------------------------------------------------------------------

# 25. Error UX

Errors should explain: 1. What happened 2. Whether the user's data is
safe 3. What action fixes it

Bad:

``` text
Error 500
```

Better:

``` text
Message couldn't be sent

Your message is saved.
We'll retry when you're online.

[Retry]
```

------------------------------------------------------------------------

# 26. Offline UX

Top-level subtle state:

``` text
● Offline
```

Messages:

``` text
Sending...
```

Failed:

``` text
Couldn't send     ↻
```

The app should remain usable with cached conversations.

Do not throw the user into a full-screen "NO INTERNET" apocalypse every
time the Wi-Fi hiccups.

------------------------------------------------------------------------

# 27. Android Gestures

Support: - System back - Predictive back where available -
Swipe-to-reply - Swipe-to-dismiss sheets - Pull-to-refresh where
meaningful - Long press - Horizontal story navigation

Gesture interactions must not conflict with Android system gestures.

------------------------------------------------------------------------

# 28. Haptics

Use subtle haptic feedback for: - Send - Reaction - Long press -
Recording start - Recording cancel - Successful action - Destructive
confirmation

Never use haptics for routine scrolling or every tiny animation.

------------------------------------------------------------------------

# 29. Responsive Android Layout

Primary design target: - 360--430 dp width

Must remain usable on: - Small phones - Standard phones - Large Android
phones - High-density displays

Avoid absolute positioning for core UI.

Use: - Flexbox - percentage/relative sizing - safe areas - dynamic text
wrapping

------------------------------------------------------------------------

# 30. Accessibility

Requirements: - 44--48 dp practical touch targets - Screen reader
labels - Semantic buttons - Contrast checks - Dynamic font scaling -
Reduced motion - State conveyed by text/icon in addition to color

Examples:

Instead of:

``` text
🔴
```

Use:

``` text
🔴 Failed
```

------------------------------------------------------------------------

# 31. Theme System

Initial themes:

### Dark

Primary default: - Charcoal background - Lavender/yellow accents - White
text

### Light

-   Warm off-white background
-   Dark text
-   Pastel cards

### Retro

-   Coral
-   Yellow
-   Cream
-   Illustration-heavy

### Minimal

-   Monochrome
-   Reduced decoration
-   Minimal gradients

Theme tokens should control: - colors - surfaces - text - shadows -
borders - illustrations - accent colors

------------------------------------------------------------------------

# 32. Component Design System

Build reusable components:

``` text
AppHeader
Avatar
StatusDot
StoryAvatar
ChatRow
MessageBubble
MessageStatus
ReplyPreview
AttachmentButton
AttachmentSheet
Composer
VoiceRecorder
VoiceMessage
MediaBubble
FileBubble
ReactionPicker
BottomSheet
EmptyState
Skeleton
SettingRow
SectionHeader
PrimaryButton
IconButton
Badge
```

Do not create one-off components when the visual pattern is reused.

------------------------------------------------------------------------

# 33. UX States Checklist

Every interactive feature should account for:

``` text
Default
Loading
Success
Empty
Error
Offline
Disabled
Pressed
Focused
Long Pressed
Selected
```

For messaging:

``` text
Draft
Sending
Sent
Delivered
Read
Failed
Retrying
Deleted
Edited
```

------------------------------------------------------------------------

# 34. UX Flow: Send Message

``` text
Type
  ↓
Composer changes
  ↓
Tap Send
  ↓
Optimistic message appears
  ↓
Message status = Sending
  ↓
Supabase insert
  ↓
Success
  ↓
Sent / Delivered / Read
```

If failed:

``` text
Sending
  ↓
Failed
  ↓
Retry
```

The UI should never freeze while waiting for the server.

------------------------------------------------------------------------

# 35. UX Flow: New Chat

``` text
Chats
  ↓
Tap +
  ↓
Search People
  ↓
Select Person
  ↓
Open Conversation
  ↓
Focus Composer
```

If the user searches: - show results immediately from cached data where
possible - continue server search asynchronously

------------------------------------------------------------------------

# 36. UX Flow: Attachment

``` text
Conversation
  ↓
+
  ↓
Attachment Sheet
  ↓
Select Gallery
  ↓
Media Picker
  ↓
Preview
  ↓
Optional Caption
  ↓
Send
  ↓
Optimistic Upload State
  ↓
Completed Media Message
```

------------------------------------------------------------------------

# 37. UX Flow: Voice Message

``` text
Press Mic
  ↓
Recording
  ↓
Move finger → Cancel
       OR
Lock → Persistent recorder
  ↓
Release / Send
  ↓
Upload
  ↓
Voice Message
```

------------------------------------------------------------------------

# 38. Visual Consistency Rules

Every screen should share: - same top spacing - same header logic - same
icon scale - same card radius - same typography hierarchy - same
interaction feedback - same animation timing

The user should know they are still inside the same app even when moving
from Chats to Settings.

------------------------------------------------------------------------

# 39. Design QA Checklist

Before shipping each screen:

### Layout

-   No clipped text
-   No accidental overlap
-   Works at 360 dp
-   Keyboard does not obscure controls

### Visual

-   Correct theme tokens
-   Consistent radius
-   Consistent icon sizes
-   Correct spacing
-   No random colors

### Interaction

-   Press feedback
-   Loading state
-   Error state
-   Empty state
-   Disabled state
-   Android back behavior

### Motion

-   Enter/exit animation
-   Gesture response
-   No unnecessary animation
-   Reduced-motion support

### Accessibility

-   Labels
-   Contrast
-   Touch targets
-   Dynamic text scaling

------------------------------------------------------------------------

# 40. Final UX Goal

The app should feel like:

**"A messenger designed by someone who actually cared about the
interface."**

Not:

**"WhatsApp, but we changed the purple color."**

The visual identity comes from the combination of: - strong typography -
expressive illustrations - colorful functional cards - dark surfaces -
playful micro-interactions - excellent spacing - fast Android
performance - predictable navigation

The design system must remain usable even when the decorative layer is
removed.
