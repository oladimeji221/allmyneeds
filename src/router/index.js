import { createRouter, createWebHistory } from 'vue-router'
import PublicLayout from '@/layouts/PublicLayout.vue'
// The landing page ships in the main bundle so first-time visitors don't wait for a second request
import HomePage from '@/pages/public/HomePage.vue'
import { useAuthStore } from '@/stores/auth'

const publicPages = import.meta.glob(['@/pages/public/*.vue', '!@/pages/public/HomePage.vue'])
const pub = (name) => publicPages[`/src/pages/public/${name}.vue`]
const auth = (name) => () => import(`@/pages/auth/${name}.vue`)
const dash = (name) => () => import(`@/pages/dashboard/${name}.vue`)
const art = (name) => () => import(`@/pages/artisan/${name}.vue`)
const adm = (name) => () => import(`@/pages/admin/${name}.vue`)

const HOME_FOR_ROLE = { user: '/dashboard', artisan: '/artisan', admin: '/admin' }

const routes = [
  // ---------------- Public site ----------------
  {
    path: '/',
    component: PublicLayout,
    children: [
      { path: '', name: 'home', component: HomePage },
      { path: 'artisans', name: 'artisans', component: pub('HireArtisansPage'), meta: { title: 'Hire artisans' } },
      { path: 'artisans/:id', name: 'artisan', component: pub('ArtisanProfilePage'), props: true },
      { path: 'gigs/:id', name: 'gig', component: pub('GigPage'), props: true },
      { path: 'jobs', name: 'jobs', component: pub('BrowseJobsPage'), meta: { title: 'Browse jobs' } },
      { path: 'jobs/:id', name: 'job', component: pub('JobDetailsPage'), props: true },
      { path: 'jobs/:id/apply', name: 'job-apply', component: pub('JobApplyPage'), props: true },
      { path: 'marketplace', name: 'marketplace', component: pub('MarketplacePage'), meta: { title: 'Marketplace' } },
      { path: 'marketplace/:id', name: 'listing', component: pub('ListingPage'), props: true },
      { path: 'how-it-works', name: 'how-it-works', component: pub('HowItWorksPage'), meta: { title: 'How it works' } },
      { path: 'contact', name: 'contact', component: pub('ContactPage'), meta: { title: 'Contact us' } },
    ],
  },

  // ---------------- Auth ----------------
  {
    path: '/',
    component: () => import('@/layouts/AuthLayout.vue'),
    children: [
      { path: 'login', name: 'login', component: auth('LoginPage'), meta: { title: 'Sign in', guestOnly: true } },
      { path: 'register', name: 'register', component: auth('RegisterPage'), meta: { title: 'Create account', guestOnly: true } },
      { path: 'forgot-password', name: 'forgot-password', component: auth('ForgotPasswordPage'), meta: { title: 'Forgot password' } },
      { path: 'reset-password', name: 'reset-password', component: auth('ResetPasswordPage'), meta: { title: 'Reset password' } },
      { path: 'verify-email', name: 'verify-email', component: auth('VerifyEmailPage'), meta: { title: 'Verify email' } },
    ],
  },

  // ---------------- Client dashboard ----------------
  {
    path: '/dashboard',
    component: () => import('@/layouts/DashboardLayout.vue'),
    meta: { requiresAuth: true, role: 'user' },
    children: [
      { path: '', name: 'dashboard', component: dash('OverviewPage'), meta: { title: 'Dashboard' } },
      { path: 'wallet', name: 'wallet', component: dash('WalletPage'), meta: { title: 'Wallet' } },
      { path: 'bookings', name: 'bookings', component: dash('BookingsPage'), meta: { title: 'Bookings' } },
      { path: 'bookings/:id', name: 'booking', component: dash('BookingDetailPage'), props: true, meta: { title: 'Booking' } },
      { path: 'messages', name: 'messages', component: dash('MessagesPage'), meta: { title: 'Messages' } },
      { path: 'jobs', name: 'my-jobs', component: dash('MyJobsPage'), meta: { title: 'My jobs' } },
      { path: 'jobs/new', name: 'post-job', component: dash('PostJobPage'), meta: { title: 'Post a job' } },
      { path: 'jobs/:id', name: 'my-job', component: dash('MyJobDetailPage'), props: true, meta: { title: 'Job' } },
      { path: 'bills/:type(airtime|data|electricity|tv)', name: 'bills', component: dash('BillsPage'), props: true, meta: { title: 'Pay bills' } },
      { path: 'bills', redirect: '/dashboard/bills/airtime' },
      { path: 'saved', name: 'saved', component: dash('SavedPage'), meta: { title: 'Saved' } },
      { path: 'notifications', name: 'notifications', component: dash('NotificationsPage'), meta: { title: 'Notifications' } },
      { path: 'settings', name: 'settings', component: dash('SettingsPage'), meta: { title: 'Settings' } },
    ],
  },

  // ---------------- Artisan dashboard ----------------
  {
    path: '/artisan',
    component: () => import('@/layouts/DashboardLayout.vue'),
    meta: { requiresAuth: true, role: 'artisan' },
    children: [
      { path: '', name: 'artisan-home', component: art('ArtisanOverviewPage'), meta: { title: 'Artisan dashboard' } },
      { path: 'bookings', name: 'artisan-bookings', component: art('ArtisanBookingsPage'), meta: { title: 'Bookings' } },
      { path: 'bookings/:id', name: 'artisan-booking', component: art('ArtisanBookingDetailPage'), props: true, meta: { title: 'Booking' } },
      { path: 'gigs', name: 'gigs', component: art('GigsPage'), meta: { title: 'My gigs' } },
      { path: 'gigs/new', name: 'gig-new', component: art('GigFormPage'), meta: { title: 'Create a gig' } },
      { path: 'gigs/:id', name: 'gig-manage', component: art('GigManagePage'), props: true, meta: { title: 'Gig' } },
      { path: 'gigs/:id/edit', name: 'gig-edit', component: art('GigFormPage'), props: true, meta: { title: 'Edit gig' } },
      { path: 'jobs', name: 'job-leads', component: art('JobLeadsPage'), meta: { title: 'Job leads' } },
      { path: 'earnings', name: 'earnings', component: art('EarningsPage'), meta: { title: 'Earnings' } },
      { path: 'messages', name: 'artisan-messages', component: dash('MessagesPage'), meta: { title: 'Messages' } },
      { path: 'notifications', name: 'artisan-notifications', component: dash('NotificationsPage'), meta: { title: 'Notifications' } },
      { path: 'settings', name: 'artisan-settings', component: dash('SettingsPage'), meta: { title: 'Settings' } },
      { path: 'listings', redirect: '/artisan/gigs' },
    ],
  },

  // ---------------- Admin ----------------
  {
    path: '/admin',
    component: () => import('@/layouts/DashboardLayout.vue'),
    meta: { requiresAuth: true, role: 'admin' },
    children: [
      { path: '', name: 'admin-home', component: adm('AdminOverviewPage'), meta: { title: 'Admin overview' } },
      { path: 'users', name: 'admin-users', component: adm('AdminUsersPage'), meta: { title: 'Users' } },
      { path: 'users/:id', name: 'admin-user', component: adm('AdminUserPage'), props: true, meta: { title: 'User' } },
      { path: 'verifications', name: 'admin-verifications', component: adm('AdminVerificationsPage'), meta: { title: 'Verifications' } },
      { path: 'transactions', name: 'admin-transactions', component: adm('AdminTransactionsPage'), meta: { title: 'Transactions' } },
      { path: 'withdrawals', name: 'admin-withdrawals', component: adm('AdminWithdrawalsPage'), meta: { title: 'Withdrawals' } },
      { path: 'disputes', name: 'admin-disputes', component: adm('AdminDisputesPage'), meta: { title: 'Disputes' } },
      { path: 'revenue', name: 'admin-revenue', component: adm('AdminRevenuePage'), meta: { title: 'Revenue' } },
      { path: 'moderation', name: 'admin-moderation', component: adm('AdminModerationPage'), meta: { title: 'Moderation' } },
      { path: 'listings', name: 'admin-listings', component: adm('AdminListingsPage'), meta: { title: 'Listings' } },
      { path: 'team', name: 'admin-team', component: adm('AdminTeamPage'), meta: { title: 'Team & audit' } },
      { path: 'platform', name: 'admin-platform', component: adm('AdminPlatformPage'), meta: { title: 'Platform settings' } },
      { path: 'notifications', name: 'admin-notifications', component: dash('NotificationsPage'), meta: { title: 'Notifications' } },
      { path: 'settings', name: 'admin-settings', component: dash('SettingsPage'), meta: { title: 'Settings' } },
      // Legacy Laravel admin URLs
      { path: 'dashboard', redirect: '/admin' },
      { path: 'view-all-users', redirect: '/admin/users' },
      { path: 'view-all-artisans', redirect: '/admin/users?role=artisan' },
      { path: 'view-all-jobs', redirect: '/admin/listings?tab=jobs' },
      { path: 'view-all-listings', redirect: '/admin/listings?tab=gigs' },
      { path: 'all-deposits', redirect: '/admin/transactions?type=deposit' },
      { path: 'all-withdrawals', redirect: '/admin/withdrawals' },
      { path: 'airtime-transactions', redirect: '/admin/transactions?type=airtime' },
      { path: 'data-transactions', redirect: '/admin/transactions?type=data' },
      { path: 'utility-bills-transactions', redirect: '/admin/transactions?type=electricity' },
      { path: 'tv-subscriptions-transactions', redirect: '/admin/transactions?type=tv' },
      { path: 'all-payments', redirect: '/admin/transactions?type=payment' },
      { path: 'user-earnings', redirect: '/admin/revenue' },
      { path: 'profile-settings', redirect: '/admin/settings' },
      { path: 'moderate-chat', redirect: '/admin/moderation' },
      { path: 'view-all-admins', redirect: '/admin/team' },
    ],
  },

  // ---------------- Shortcuts & legacy Laravel URLs ----------------
  { path: '/post-job', redirect: '/dashboard/jobs/new' },
  { path: '/bills', redirect: '/dashboard/bills/airtime' },
  { path: '/become-a-member', redirect: '/register' },
  { path: '/new-password', redirect: '/reset-password' },
  { path: '/email-verification', redirect: '/verify-email' },
  { path: '/hire-artisans', redirect: '/artisans' },
  { path: '/search-jobs', redirect: '/jobs' },
  { path: '/contact-us', redirect: '/contact' },
  { path: '/bills-payment/Buy-airtime', redirect: '/dashboard/bills/airtime' },
  { path: '/bills-payment/Buy-Data', redirect: '/dashboard/bills/data' },
  { path: '/bills-payment/Electricity-bills-payment', redirect: '/dashboard/bills/electricity' },
  { path: '/bills-payment/tv-subscriptions', redirect: '/dashboard/bills/tv' },
  { path: '/user/:rest(.*)*', redirect: '/dashboard' },
  { path: '/artisan/dashboard', redirect: '/artisan' },
  { path: '/artisan/all-bookings', redirect: '/artisan/bookings' },
  { path: '/artisan/all-listings', redirect: '/artisan/gigs' },
  { path: '/artisan/create-listing', redirect: '/artisan/gigs/new' },
  { path: '/artisan/user-chat', redirect: '/artisan/messages' },
  { path: '/artisan/profile-settings', redirect: '/artisan/settings' },

  {
    path: '/:pathMatch(.*)*',
    component: PublicLayout,
    children: [{ path: '', name: 'not-found', component: pub('NotFoundPage'), meta: { title: 'Page not found' } }],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: (to, from, saved) => saved ?? (to.hash ? { el: to.hash } : { top: 0 }),
})

router.beforeEach((to) => {
  const session = useAuthStore()
  if (to.matched.some((r) => r.meta.requiresAuth) && !session.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.meta.guestOnly && session.isAuthenticated) return HOME_FOR_ROLE[session.role]
  const role = to.matched.find((r) => r.meta.role)?.meta.role
  if (role && session.role !== role) return HOME_FOR_ROLE[session.role]
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · AllMyNeeds` : 'AllMyNeeds — Hire, work, buy & pay in one place'
})

// After a new deploy, pages lazy-loaded by an already-open tab point at chunk files that no longer
// exist. Reload once, straight to the page the user was heading for, to pick up the new build.
router.onError((err, to) => {
  if (!/dynamically imported module|Importing a module script failed/i.test(err?.message ?? '')) return
  const key = 'amn:chunk-reload'
  if (sessionStorage.getItem(key) === to.fullPath) return // already tried; avoid a reload loop
  sessionStorage.setItem(key, to.fullPath)
  window.location.assign(to.fullPath)
})
router.afterEach(() => sessionStorage.removeItem('amn:chunk-reload'))

// Once the first page is up and the browser is idle, fetch the public pages and sign-in in the
// background so later clicks open instantly instead of waiting on the network.
const idle = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 1500))
router.isReady().then(() => idle(() => {
  const warm = ['artisans', 'jobs', 'marketplace', 'how-it-works', 'artisan', 'job', 'listing', 'gig', 'login', 'register']
  for (const r of router.getRoutes()) {
    const load = r.components?.default
    if (warm.includes(r.name) && typeof load === 'function' && !load.render && !load.setup) load().catch(() => {})
  }
}))

export default router
