import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

const KEY = 'amn:session'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

/**
 * Session store. Until the Laravel API is connected, sign-in is simulated
 * and the session lives in localStorage. Replace the bodies of login /
 * register / logout with Sanctum calls; the public surface stays the same.
 */
export const useAuthStore = defineStore('auth', () => {
  const user = ref(JSON.parse(localStorage.getItem(KEY) ?? 'null'))
  watch(user, (v) => (v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY)), { deep: true })

  const isAuthenticated = computed(() => !!user.value)
  const role = computed(() => user.value?.role ?? null)
  const firstName = computed(() => user.value?.name.split(' ')[0] ?? '')

  async function login({ email, password, role = 'user' }) {
    await wait(700)
    if (!email || password.length < 8) throw new Error('Incorrect email or password.')
    user.value = {
      id: 'u_1001',
      name: role === 'artisan' ? 'Oladimeji Emilolorun' : role === 'admin' ? 'Ifeoma Nwachukwu' : 'Oladimeji Gideon',
      email,
      phone: '0705 871 0433',
      role,
      state: 'Lagos',
      city: 'Ikeja',
      verified: true,
      joined: '2024-01-15',
      preferredCategories: ['carpentry', 'plumbing', 'electrical'],
    }
  }

  async function register(payload) {
    await wait(900)
    user.value = {
      id: 'u_' + Date.now(),
      name: `${payload.firstName} ${payload.lastName}`.trim(),
      email: payload.email,
      phone: payload.phone ?? '',
      role: payload.role,
      state: payload.state ?? '',
      city: '',
      verified: false,
      joined: new Date().toISOString(),
      preferredCategories: payload.categories ?? [],
    }
  }

  function update(patch) {
    user.value = { ...user.value, ...patch }
  }

  function logout() {
    user.value = null
  }

  return { user, isAuthenticated, role, firstName, login, register, update, logout }
})
