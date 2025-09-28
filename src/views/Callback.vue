<template>
  <div class="callback-container">
    <div class="callback-card">
      <div class="loading-section">
        <div class="loading-spinner"></div>
        <h2>กำลังประมวลผล...</h2>
        <p>กรุณารอสักครู่ เรากำลังเชื่อมต่อบัญชี LINE ของคุณ</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

onMounted(async () => {
  console.log('Callback mounted')
  const code = route.query.code as string
  const state = route.query.state as string
  const error = route.query.error as string

  if (error) {
    console.error('LINE login error:', error)
    router.push('/?error=login_failed')
    return
  }

  if (code && state) {
    // Verify state
    const storedState = localStorage.getItem('line_login_state')
    if (state !== storedState) {
      console.error('Invalid state parameter')
      router.push('/?error=invalid_state')
      return
    }

    // Exchange code for token
    const success = await authStore.loginWithCode(code)
    
    if (success) {
      router.push('/')
    } else {
      router.push('/?error=login_failed')
    }

    // Clean up
    localStorage.removeItem('line_login_state')
  } else {
    // No code provided, redirect to home
    router.push('/')
  }
})
</script>

<style scoped>
.callback-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #00B900 0%, #00C300 100%);
  padding: 20px;
}

.callback-card {
  background: white;
  border-radius: 16px;
  padding: 60px 40px;
  max-width: 400px;
  width: 100%;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.loading-section h2 {
  color: #333;
  margin: 20px 0 10px 0;
  font-size: 24px;
  font-weight: 600;
}

.loading-section p {
  color: #666;
  margin: 0;
  font-size: 16px;
  line-height: 1.5;
}

.loading-spinner {
  width: 60px;
  height: 60px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #00B900;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>
