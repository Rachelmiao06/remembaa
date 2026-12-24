# 记得咩？ (folder name: pill-reminder)

A minimal personal supplement companion. Two destinations: Today and Journal. Everything else is a contextual flow.
Read docs/SPEC.md and docs/DECISIONS.md before changing behavior.

## Stack
Next.js 16 (App Router, TypeScript), Tailwind 4, no backend. This Next.js has breaking changes: read AGENTS.md first.
Run: `npm run dev -- --port 3210`. Check: `npm test`, `npm run typecheck`, `npm run lint`.

## Rules
- The product is 「记得咩？」. Tagline: 记得吃，也记得有人惦记你。
- User-facing text is Simplified Chinese: warm, understated, slightly mischievous, natural spoken Chinese. Never scolding or patronizing, no guilt, no streaks. Use "咩" rarely.
- Before writing or changing any text that explains a supplement, read `docs/WRITING.md`. Follow the two model texts there (维生素 D, 茶氨酸), written by the owner. In short: a full definition first, then every step from cause to effect, terms explained at once, and what to do. No numbers or study methods in the text; "部分研究发现，可能……" only for an effect that is not settled. No phrase that repeats from page to page. Sources only in the closed 参考资料.
- The newest message decides. When a short correction differs from an earlier long brief, follow the correction.
- Every amount carries a status: sample, unverified or confirmed. An unverified amount is never shown as a medical instruction.
- The app organizes what the label says and flags questions for a pharmacist. It never sets a dose, never says "safe together", never suggests a make-up dose.
- Data stays on the device. No health information or photos go to any external service. No paid APIs, no deployment without the owner's approval.
- Colors, type and radius only from tokens in `src/app/globals.css`. No typed-in colors.
- Pages in `src/app/` stay thin. A feature never edits another feature's folder.
- Text and settings live in a feature's `content.ts` when they grow beyond a few lines.

## Who owns which files
| Files | Owner |
|---|---|
| `docs/design/system.html`, `src/app/globals.css` tokens and `src/components/ui/` | Art Director |
| `docs/design/ux.html` | UX Designer |
| `src/lib/supplements.ts`, `src/lib/schedule.ts`, their tests, `docs/INTELLIGENCE.md` | Supplement Intelligence |
| `public/assets/products/`, `src/lib/product-images.ts`, `src/components/product/`, `docs/design/packshots.html` | Product Imagery |
| `src/lib/plan.ts`, `src/lib/safety.ts`, `src/lib/review.ts`, their tests, `docs/PLANNING.md` | Planning & Safety |
| `docs/design/motion.html` | Motion Designer |
| `src/lib/reminders.ts`, its test, `docs/NOTIFICATIONS.md` | Notification Logic |
| `src/features/today/` | Today Builder |
| `src/features/journal/` | Journal Builder |
| `src/features/detail/`, `src/lib/marks.ts` (the one page of a supplement, and the marks beside its name) | Main agent |
| `src/features/onboarding/`, `src/features/onboarding2/`, `docs/design/onboarding-review.md` | Onboarding Builder |
| `src/features/preview/` | Visual QA |
| `src/lib/store.ts`, `src/lib/day.ts`, `src/app/`, `src/features/shell/`, `src/components/ProductSlot.tsx`, `src/features/journey/`, `CLAUDE.md`, `docs/SPEC.md`, `docs/DECISIONS.md`, `package.json` | Main agent |
| `src/features/setup/`, `src/features/routine/`, `src/features/reminder/` | Iteration-1 draft. Read for reference; the main agent moves or retires it. |

Shared files change one owner at a time. Need a change in a file you do not own: say so in your report, do not edit it.
Only the main agent commits, switches branches or starts the dev server.

## Shared contracts (read before building a page)
- Routes: `/` Today, `/journal` Journal, `/onboarding` first-time flow. These are the revised screens (`src/features/today2`, `journal2`, `onboarding2`). `/today-2`, `/journal-2`, `/onboarding-2`, `/compare` redirect to them. The earlier screens are unlinked at `/old`, `/old/journal`, `/old/onboarding`; `/preview`, `/alarm-poc`, `/draft` are unlinked tools. No new preview routes: change the product in place. A feature exports one client component and manages its own sub-views in local state.
- Wrap a tab screen in the shell the revised screens use (`Shell2` from `@/features/today2/calm`; the earlier `AppShell` in `src/features/shell` serves only `/old`).
- A supplement has one page: `Detail` from `@/features/detail/Detail`. Lists use `NameMarks` and `DoseLink` from `@/features/detail/marks`. No second layout for a source of data; `scripts/browser-checks/detail.mjs` checks this.
- State: only `useStore`, `update`, `updateItem`, `updateProfile`, `mark`, `unmark`, `setMedAnswers` from `@/lib/store`. No second store, no direct localStorage.
- Day and slots: `dayOf`, `slotsOf`, `included`, `answers` from `@/lib/day`. Intake states: `@/lib/intake`. Explanations: `@/lib/literacy`. Questions and overlaps: `@/lib/schedule`.
- Product pictures: only `ProductSlot` from `@/components/ProductSlot`.
- UI: only components from `@/components/ui` and tokens. Missing a shared component: build it inside your feature folder and say so in your report.
- Read the clock inside `useEffect` (or pass it in), never during render: server and browser must render the same first frame.
