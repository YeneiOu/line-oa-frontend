import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiService, type UserProfile } from '../services/api'

export const useAuthStore = defineStore('auth', () => {
  // State
  const token = ref<string | null>(localStorage.getItem('auth_token'))
  const user = ref<UserProfile | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // Getters
  const isAuthenticated = computed(() => !!token.value)
  const isLineConnected = computed(() => !!user.value?.lineUserId)

  // Actions
  async function loginWithCode(code: string) {
    isLoading.value = true
    error.value = null

    try {
      const response = await apiService.exchangeCodeForToken(code)
      
      if (response.success && response.token) {
        token.value = response.token
        localStorage.setItem('auth_token', response.token)
        
        // Fetch user profile
        await fetchUserProfile()
        
        return true
      } else {
        error.value = response.message || 'Login failed'
        return false
      }
    } catch (err) {
      error.value = 'Network error occurred'
      return false
    } finally {
      isLoading.value = false
    }
  }

  async function fetchUserProfile() {
    if (!token.value) return

    try {
      const profile = await apiService.getUserProfile(token.value)
      if (profile) {
        user.value = profile
      }
    } catch (err) {
      console.error('Error fetching user profile:', err)
    }
  }

  function logout() {
    token.value = null
    user.value = null
    error.value = null
    localStorage.removeItem('auth_token')
  }

  function clearError() {
    error.value = null
  }

  // Initialize store
  if (token.value) {
    fetchUserProfile()
  }

  return {
    // State
    token,
    user,
    isLoading,
    error,
    // Getters
    isAuthenticated,
    isLineConnected,
    // Actions
    loginWithCode,
    fetchUserProfile,
    logout,
    clearError
  }
})
