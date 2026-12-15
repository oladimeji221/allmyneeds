import {
  LayoutDashboard, Wallet, CalendarCheck, MessagesSquare, Briefcase, PlusCircle, Smartphone, Wifi, Zap, Tv,
  Heart, Bell, Settings, Store, Users, ShieldCheck, Receipt, BarChart3, Inbox, Banknote, Search, UserRound,
  BadgeCheck, LayoutList, ArrowUpFromLine, Scale, Flag, UsersRound, SlidersHorizontal,
} from 'lucide-vue-next'

// Sidebar sections per role. `badge` names a key in the layout's badge map.
export const NAV = {
  user: [
    { items: [
      { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, exact: true },
      { label: 'Wallet', to: '/dashboard/wallet', icon: Wallet },
      { label: 'Bookings', to: '/dashboard/bookings', icon: CalendarCheck },
      { label: 'Messages', to: '/dashboard/messages', icon: MessagesSquare, badge: 'messages' },
    ] },
    { title: 'Jobs', items: [
      { label: 'My jobs', to: '/dashboard/jobs', icon: Briefcase, exact: true },
      { label: 'Post a job', to: '/dashboard/jobs/new', icon: PlusCircle },
    ] },
    { title: 'Pay bills', items: [
      { label: 'Airtime', to: '/dashboard/bills/airtime', icon: Smartphone },
      { label: 'Data', to: '/dashboard/bills/data', icon: Wifi },
      { label: 'Electricity', to: '/dashboard/bills/electricity', icon: Zap },
      { label: 'TV', to: '/dashboard/bills/tv', icon: Tv },
    ] },
    { title: 'Account', items: [
      { label: 'Saved', to: '/dashboard/saved', icon: Heart },
      { label: 'Notifications', to: '/dashboard/notifications', icon: Bell, badge: 'notifications' },
      { label: 'Settings', to: '/dashboard/settings', icon: Settings },
    ] },
  ],
  artisan: [
    { items: [
      { label: 'Overview', to: '/artisan', icon: LayoutDashboard, exact: true },
      { label: 'Bookings', to: '/artisan/bookings', icon: Inbox, badge: 'requests' },
      { label: 'Messages', to: '/artisan/messages', icon: MessagesSquare, badge: 'messages' },
      { label: 'Earnings', to: '/artisan/earnings', icon: Banknote },
    ] },
    { title: 'Grow', items: [
      { label: 'My gigs', to: '/artisan/gigs', icon: Store, exact: true },
      { label: 'Create a gig', to: '/artisan/gigs/new', icon: PlusCircle },
      { label: 'Job leads', to: '/artisan/jobs', icon: Search },
    ] },
    { title: 'Account', items: [
      { label: 'Public profile', to: '/artisans/oladimeji-emilolorun', icon: UserRound },
      { label: 'Notifications', to: '/artisan/notifications', icon: Bell, badge: 'notifications' },
      { label: 'Settings', to: '/artisan/settings', icon: Settings },
    ] },
  ],
  admin: [
    { items: [
      { label: 'Overview', to: '/admin', icon: LayoutDashboard, exact: true },
    ] },
    { title: 'People', items: [
      { label: 'Users', to: '/admin/users', icon: Users },
      { label: 'Verifications', to: '/admin/verifications', icon: BadgeCheck, badge: 'verifications' },
    ] },
    { title: 'Money', items: [
      { label: 'Transactions', to: '/admin/transactions', icon: Receipt },
      { label: 'Withdrawals', to: '/admin/withdrawals', icon: ArrowUpFromLine, badge: 'withdrawals' },
      { label: 'Disputes', to: '/admin/disputes', icon: Scale, badge: 'disputes' },
      { label: 'Revenue', to: '/admin/revenue', icon: BarChart3 },
    ] },
    { title: 'Trust & safety', items: [
      { label: 'Moderation', to: '/admin/moderation', icon: Flag, badge: 'flags' },
      { label: 'Listings', to: '/admin/listings', icon: LayoutList },
    ] },
    { title: 'System', items: [
      { label: 'Team & audit', to: '/admin/team', icon: UsersRound },
      { label: 'Platform', to: '/admin/platform', icon: SlidersHorizontal },
      { label: 'Notifications', to: '/admin/notifications', icon: Bell, badge: 'notifications' },
      { label: 'Settings', to: '/admin/settings', icon: Settings },
    ] },
  ],
}
