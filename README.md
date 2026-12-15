# AllMyNeeds — web front end

Vue 3 + Vite + Tailwind CSS v4 rebuild of the AllMyNeeds Laravel/Livewire prototype.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Structure

| Path | What it holds |
| --- | --- |
| `src/assets/main.css` | Design tokens (brand colours, shadows, font) and shared classes (`card`, `input`, `chip`…) |
| `src/data/catalog.js` | Mock data shaped like the future API responses |
| `src/lib/` | Formatting helpers (`naira`, `timeAgo`, `cdn`) and `useQueryFilters` (filters ↔ URL) |
| `src/stores/` | Pinia stores: `auth`, `wallet`, `saved` (localStorage); `inbox` (messages + notifications, drives sidebar badges); artisan side: `artisanJobs`, `earnings`, `gigs` |
| `src/components/ui/` | Primitives: buttons, avatars, ratings, page hero… |
| `src/components/` | Domain components: header, footer, artisan/job/listing cards, filters |
| `src/layouts/` | Page shells: public, auth (split screen), dashboard (role-based sidebar in `navigation.js`) |
| `src/pages/auth/`, `src/pages/dashboard/` | Auth flow and client dashboard |
| `src/components/dashboard/` | Dashboard parts: stat cards, modal, receipt, transaction row |
| `src/pages/public/` | Public site pages |

## Roadmap

1. **Phase 1 (done)**: foundation + public site (home, artisans, profile, gig, jobs, job detail/apply, marketplace, listing, how it works, contact)
2. **Phase 2 (done)**: auth: sign in, sign up (client or 3-step artisan with ID upload), forgot/reset password, 6-digit email verification, route guards
3. **Phase 3 (done)**: client dashboard: overview, wallet (fund, history, receipts), bookings + escrow timeline, messages, notifications, post/manage jobs, saved, settings, and bills (airtime, data, electricity, TV)
4. **Phase 4 (done)**: artisan dashboard (`/artisan`): overview with availability toggle, booking requests (accept/decline), job lifecycle (start → mark complete → client approval → paid out), gigs (create/edit/pause/delete with live preview), job leads with quotes, earnings and withdrawals, payout account, plus shared messages/notifications/settings
5. **Phase 5 (done)**: admin panel (`/admin`): overview KPIs and needs-attention queue, users (suspend, wallet adjustments), artisan ID verification, transactions (retry/refund, CSV export), withdrawal approvals, escrow disputes (release/refund/split), revenue report, chat/listing moderation, listings, team roles + audit log, platform settings (fees, commissions, service switches, maintenance). Every admin action is written to the audit log. The landing page was also redesigned: bills moved out of the hero into a small "Also on AllMyNeeds" band
6. API: replace `src/data/catalog.js` and `src/data/admin.js` with calls to the Laravel API (Sanctum)

Forms marked `TODO(phase: API)` currently simulate submission.

### Demo sign-in

Sign-in is simulated. Use any email and a password of 8+ characters. The login page has a
**Demo mode** switch to enter as Client, Artisan or Admin. The session, wallet and saved items
live in `localStorage` (`src/stores/`) until the Laravel API (Sanctum) is connected.

Old Laravel URLs (`/hire-artisans`, `/bills-payment/Buy-airtime`, `/user/dashboard`, `/admin/view-all-users`, …) redirect to their new pages.
