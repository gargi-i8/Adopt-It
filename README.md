# Adopt-It

30-day micro-habit tracker with a focus partner and focus timer.
BTech Web Development | Course Project 2026-27 | Stage 4: Working project progress review

Gargi Baranwal | Roll number 2602017 | Faculty guide: Deepika Bhansali
GitHub: https://github.com/gargi-i8/Adopt-It.git

## How to run

Open `index.html` in a browser. There is no server or install step. Progress is saved in the browser (localStorage).

## Folder structure

```
adopt-it/
|-- index.html          Home page
|-- habits.html         Adopt a Habit page (cards + validated form)
|-- dashboard.html      30-Day Dashboard (streak calendar, check-in, nudge)
|-- focus-room.html     Focus Room (countdown timer, goals, check-in)
|-- css/style.css       All styles
|-- js/script.js        Form validation, pairing, streak, timer
`-- images/logo.svg     Logo
```

## What works now (for the live demo)

| Page | Working | Still to do |
|------|---------|-------------|
| Home | Hero, how-it-works steps, focus policy, links, shared header/footer | Final copy and polish |
| Adopt a Habit | Habit cards, form validation (name, email, timezone, habit, goal), partner matching by habit + timezone from a sample pool, "waiting for partner" message, save to localStorage | Browser notification permission |
| Dashboard | Streak text and progress bar, 30-day calendar (done / today / missed), Mark today done, partner status card, nudge button, 8:00 PM reminder status, demo tools | In-page 8:00 PM browser notification |
| Focus Room | 25/50 minute countdown with Start/Pause/Reset, daily goals, mic/cam button labels, log check-in | Real camera preview, session log list |

Demo order: Home -> Adopt a Habit (try an empty form, then Code 1 Hour Daily + IST) -> Dashboard (Mark today done, "Pretend a day passed", nudge) -> Focus Room (25 min, Start, log check-in).

## Remaining features and plan (code completion: 18 December 2026)

1. Camera preview in the Focus Room using `getUserMedia`, with working mic/camera toggles.
2. Browser notification for the 8:00 PM reminder while the site is open.
3. Session log list in the Focus Room.
4. Fix the Stage 4 feedback from faculty.
5. Run every test in the testing plan on desktop and a 375px mobile width, and fix problems.
6. Final polish, keep CSS/JS organised, update the AI use declaration.

## Suggested Git commits (use your own words)

- Add project folder structure and shared stylesheet
- Add home page with how-it-works section
- Add habit cards and adoption form with validation
- Add partner matching and localStorage saving
- Add 30-day dashboard calendar and check-in button
- Add focus room countdown timer

## Notes

- There is no server, so the partner is a simulated person from a sample pool in `js/script.js`.
- "Pretend a day passed" and "Start over" on the dashboard are demo tools for the review.
