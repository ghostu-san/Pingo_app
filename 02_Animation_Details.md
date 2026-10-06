# Messenger Animation Specification

## 1. Motion Philosophy

The UI should feel alive without behaving like a washing machine full of
loose Lego.

Animation goals: - Fast - Smooth - Predictable - Purposeful - Consistent

Use **React Native Reanimated 4** for UI-thread animations and
gesture-driven motion.

Prefer animating: - `transform` - `opacity` - other non-layout visual
properties

Avoid frequently animating: - `width` - `height` - `top` - `left` -
`margin` - `padding`

These layout-affecting properties can cause more expensive work.
Reanimated's current performance guidance specifically recommends
non-layout properties where possible.

## 2. Global Motion Tokens

``` ts
export const motion = {
  instant: 100,
  fast: 160,
  normal: 240,
  emphasis: 320,
  slow: 450,

  spring: {
    gentle: { damping: 18, stiffness: 180 },
    snappy: { damping: 20, stiffness: 280 },
    playful: { damping: 14, stiffness: 220 },
  },
}
```

These are starting values, not sacred commandments.

## 3. Screen Transitions

### Push

-   Incoming screen: translateX 24 → 0
-   Opacity: 0 → 1
-   Duration: 220--280 ms
-   Easing: cubic out

### Pop

-   Current screen: translateX 0 → 20
-   Opacity: 1 → 0
-   Duration: 180--220 ms

### Modal / bottom sheet

-   translateY: screen height → 0
-   slight scale: 0.98 → 1
-   opacity: 0 → 1
-   Use spring for the final 15--20% of travel

## 4. Chat List

### Initial load

Stagger each visible row: - opacity 0 → 1 - translateY 8 → 0 - delay
20--35 ms per row - cap the animation to the first 8--10 rows

Do not animate hundreds of rows.

### New message preview

When a chat receives a new message: - row background briefly
highlights - avatar scales 0.96 → 1.04 → 1 - unread badge pops from 0.7
→ 1

Duration: 180--260 ms.

## 5. Message Arrival

Incoming message: 1. opacity 0 → 1 2. scale 0.96 → 1 3. translateY 6 → 0

Use a snappy spring.

Do not animate the entire message list when one message arrives.

## 6. Outgoing Message

When sending: - Composer send button rotates/scales slightly - New
bubble enters from translateY 8 - scale 0.97 → 1 - opacity 0 → 1

Delivery state: - Sending: subtle spinner - Sent: check mark fades in -
Read: double-check state fades in

Keep status animation under 200 ms.

## 7. Typing Indicator

Three dots: - Each dot scales 0.75 → 1 → 0.75 - TranslateY 0 → -4 → 0 -
Stagger: 120 ms

Loop continuously while typing is active.

Use Reanimated shared values rather than React state on every animation
frame.

## 8. Composer

### Focus

-   Input container slightly brightens
-   attachment controls compress by 2--4%
-   send button morphs from microphone → send

Use: - opacity - scale - rotate

Do not animate layout-heavy width changes if avoidable.

## 9. Send Button Morph

Empty: - microphone icon - scale 1

Text entered: - microphone fades out - send icon fades in - button
rotates 6° - scale 0.92 → 1

Duration: 180 ms.

## 10. Voice Recording

On press: - microphone button scales 1 → 1.12 - recording panel slides
upward - waveform begins pulsing

While recording: - waveform animation - timer updates once per second,
not every frame - recording dot pulses

Cancel: - slide-to-cancel indicator follows finger - when threshold is
reached, use red accent and slight shake - release beyond threshold
dismisses recording

## 11. Attachment Sheet

Opening: - bottom sheet translateY - backdrop opacity - tiles stagger
upward

Tiles: - translateY 16 → 0 - opacity 0 → 1 - scale 0.94 → 1

Stagger 30--45 ms.

Closing: - reverse quickly - backdrop disappears first

## 12. Reactions

Reaction picker: - bubble expands from scale 0.92 → 1 - individual emoji
buttons enter with 20--30 ms stagger

Reaction added: - emoji scales 0.6 → 1.15 → 1 - optional tiny rotation -
duration \~280 ms

## 13. Long Press

When message is long-pressed: - message scales to 1.015 - surrounding UI
dims slightly - action sheet enters

Use subtle haptic feedback.

Do not enlarge enough to alter surrounding layout.

## 14. Swipe-to-Reply

Gesture: - message follows finger horizontally - clamp movement to \~72
dp - reply icon opacity follows progress

Threshold: - \~48--56 dp

On trigger: - spring message back - reply icon briefly scales

## 15. Read Receipt

When a message becomes read: - check icon fades/scales in - do not
animate the entire bubble

## 16. Stories

Story ring: - unseen state has subtle animated gradient/rotation only
when visible - viewed state becomes static

Story viewer: - progress bars animate linearly - tap left/right
transitions with horizontal slide - vertical swipe down dismisses with
scale + opacity

## 17. Profile

Avatar: - shared-element-like transition if navigation architecture
supports it - otherwise use coordinated scale/translate animations

Profile cards: - enter with small vertical stagger - avoid excessive
motion

## 18. Calls

Incoming call: - avatar pulse - call card slides from bottom - accept
button uses subtle breathing animation

Connected: - controls fade in - connection indicator uses small pulse

## 19. Navigation Bar

Selected tab: - icon scales 0.92 → 1.08 → 1 - label opacity 0.6 → 1 -
indicator expands horizontally

Keep navigation animation under 250 ms.

## 20. Loading States

Prefer skeletons over spinning indicators for content.

Skeleton: - subtle shimmer - one shared animation value where possible -
avoid creating an independent JS timer per skeleton

## 21. Error States

Use: - short shake on the affected control - icon bounce - message
fade/slide

Do not shake the entire screen. The user did not commit a crime.

## 22. Haptics

Use haptics sparingly: - message sent - reaction added - recording
started - recording cancelled - destructive action confirmation - tab
selection if useful

Never trigger haptics on every animation frame.

## 23. Reduced Motion

Create a `useReducedMotion()` policy.

When enabled: - remove decorative looping animations - replace complex
transitions with short fades - keep essential state feedback

## 24. Performance Rules

-   Keep animation calculations on the UI thread.
-   Prefer Reanimated shared values/worklets.
-   Avoid React state updates for frame-by-frame animation.
-   Animate transforms/opacity instead of layout whenever possible.
-   Virtualize long lists.
-   Limit simultaneous animated components, especially on low-end
    Android.
-   Profile release builds on physical Android hardware.
-   Avoid expensive blur/filter effects over large surfaces.
-   Avoid giant animated SVG trees.

Current Reanimated performance guidance notes that multiple simultaneous
animations can reduce FPS, and recommends minimizing layout-affecting
animations.

## 25. Animation Acceptance Criteria

A motion feature passes when: - No visible hitch during normal
interaction - No dropped-frame feeling during chat scrolling - Gesture
response feels immediate - Animation duration is consistent with the
motion token - Android back gesture remains responsive - Reduced-motion
mode works - No memory growth from looping animations
