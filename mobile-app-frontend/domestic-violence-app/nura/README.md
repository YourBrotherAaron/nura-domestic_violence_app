# Nura front-end (new design)

The new design from the team's clickable prototype (destina7/domesticViolencePrototype), built with
NativeWind and Material Design 3 colour roles. Up to date with the prototype's "finished prototype"
version of 7 Dec 2026. The screens live in `app/nura/`, everything they are built from lives here in `nura/`.

## How to open it

- The app opens on it: `app/index.tsx` sends you to `/nura`.
- On web: go to `http://localhost:8081`.
- **Settings > Demo controls** (dev only) lets you switch the colour scheme, the nav bar tint, and the cover app's design (A · Nura style, B · Figma style) and backdrop live, show the
  failure screens, see every component and jump to any screen.

## Folder structure

```
nura/
  theme/
    schemes.ts          the 3 colour schemes (None, A · Recommended, B · Experimental dark),
                        one value per colour role, plus the component colours (summary card,
                        Saved chip, switch, glass nav, ...) worked out from them
    ThemeProvider.tsx   puts the active scheme on screen (CSS variables + useNuraTheme())
    contrast.ts         the WCAG contrast check
  components/
    ui/                 generic building blocks: Button, Card, ListRow + ListGroup, Chip,
                        Switch, TextField, Screen/TopBar/BackPill/Content/Dock, Typography, ...
    *.tsx               Nura-specific pieces built from ui/: TabScreen + the floating glass
                        BottomNav (its pill, GlassTabs, is shared with the cover app), SummaryCard, EntryRow, EmergencyCard, ResourceRow,
                        ProtectionCard, PermissionSwitchRow, StatusMessage, the cover app, the practice parts and
                        the two way-in animations (WayInArt)
  hooks/                useTripleTap (secret way in), usePractice (both practices), useSaveEntry,
                        usePermission (microphone and camera),
                        useMicRecorder (the real microphone, used by NuraProvider)
  state/
    NuraProvider.tsx    app state (entries, cover app, recording, toast, demo failures)
    mock-data.ts        demo content, to be replaced by services/api.ts
  navigation.ts         every route + go / swap / back / startFresh helpers

app/nura/
  index.tsx             setup 1: welcome
  setup/disguise.tsx    setup 2: hide Nura behind another app (the cover app)
  setup/way-in.tsx      setup 3: your private way in (tap 3x) and the hidden recording (hold 3 s)
  setup/permissions.tsx setup 4: allow the microphone and the camera
  sign-in.tsx           setup 5: sign in
  home.tsx case.tsx resources.tsx settings.tsx      the 4 tabs (case.tsx is the Saved tab)
  hidden-behind.tsx     change the cover app, opened from Settings
  record/               note, voice, camera, saved, not-saved, mic-denied, camera-denied
  entry/[id].tsx        one saved entry
  cover.tsx             the cover app shown after Hide (tap the ring 3x / hold it 3 s);
                        while recording it shows an orange ring and a "Focus session" timer
  cover-settings.tsx    the cover app's own Settings: never mentions or links to Nura
  practice/tap.tsx      practice the way in
  practice/hold.tsx     practice the hidden recording
  demo.tsx              demo controls (dev only)
```

## Rules

1. **No hex codes in components.** Use the `nura-*` classes (`bg-nura-action`, `text-nura-on-surface`, `border-nura-outline-var`).
   For props that need a real colour (icons, svg), use `useNuraTheme().colors.<role>`.
2. **Screens are built from components**, components from `ui/`. If you copy the same styling twice, make a component.
3. **Navigation goes through `nura/navigation.ts`**, so paths are only written once.
4. **Every screen inside the app is a `<TabScreen tab="...">`**, so Hide (quick exit) is always in reach.
   Only setup, the cover app and the practices use a plain `<Screen>`.
5. **When the final palette is chosen**, change `DEFAULT_SCHEME` in `theme/schemes.ts` (or edit the values there). Nothing else changes.
6. **Don't switch `shadow-*` classes on and off.** It works on web but crashes on phones. Use a `boxShadow` style
   instead, like `OPEN_CARD_SHADOW` in `components/ui/Card.tsx`.

## Which colour role is used where

| Component | Background | Text / border |
|---|---|---|
| Button primary | action (pressed: action-hover) | on-action |
| Button secondary (outlined) | transparent | border and text action-ink |
| Button danger (Call 112) | error | on-error |
| Card | surface | border outline-var |
| Card strong / selected row | highlight | text `ui.strongText` / `ui.strongMuted` (both orange in B · Experimental, with `CardTitle` in bold); selected border primary |
| Summary card (Home, Saved) | highlight mixed 60% with surface, shadow | |
| List group | surface | border outline-var, dividers outline-var |
| Filled row | container | |
| Text field | transparent | border outline, focus action-ink |
| Switch, checkbox, radio (on) | primary | on-primary |
| Chip (Saved) | highlight | text on-primary-container |
| Chip (action: Try, Call) | transparent | border and text action-ink |
| Back pill | surface | border outline |
| Glass nav | surface at 50% (tint A, the default) or primary-container at 40% (tint B) | active lens primary-container |
| Toast | inverse | on-inverse |
| Screen | bg | on-surface / on-surface-var |

B · Experimental (dark) changes a few of these: see `overrides` in `schemes.ts`.

## Demo walkthrough

With the app running (`npm run web`), `npm run demo:walk` opens it in a phone-sized window and
wanders through Nura and the cover app at random. It only looks around: it adds, saves and switches
nothing. Close the window or press Ctrl+C to stop, or add `-- --minutes=3`. What it may tap on each
screen is listed in `SCREENS` in `scripts/demo-walk.js`.

## Contrast check

Every scheme is checked against WCAG 2.2 AA on the 17 colour pairs the components use
(`nura/theme/contrast.ts`). Two ways to see it:

- **In the app:** Settings > Demo controls shows the result for the active scheme, with a
  suggested fix colour for every problem.
- **As a report:** `npm run audit:contrast` prints a summary, `npm run audit:contrast -- --write`
  saves the full table to `docs/contrast-audit.md`.

When you change a colour in `schemes.ts`, run it again.

## Still to connect (search for `TODO`)

- Sign in and saving entries through `services/api.ts`
- Taking the photo or video: the camera view is live, but the shutter does not capture anything yet
- Keeping the audio: the microphone records, but the file is deleted on Stop (`hooks/useMicRecorder.ts`). Playback too
- Password reset ("Forgot password?") and the real explanation per place on Resources
- The glass nav has no blur yet (it would need `expo-blur`); it is see-through, not frosted
