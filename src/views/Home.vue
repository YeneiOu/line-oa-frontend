<template>
  <div class="home">
    <LineLogin 
      v-if="currentStep === 'login'" 
      @continue="goToBooking" 
    />
    <BookingForm 
      v-else-if="currentStep === 'booking'" 
      @back="goToLogin" 
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import LineLogin from '../components/LineLogin.vue'
import BookingForm from '../components/BookingForm.vue'

// Stores
const authStore = useAuthStore()

// State
const currentStep = ref<'login' | 'booking'>('login')

// Methods
function goToBooking() {
  currentStep.value = 'booking'
}

function goToLogin() {
  currentStep.value = 'login'
}

// Initialize
onMounted(() => {
  // If user is already authenticated, go to booking
  if (authStore.isAuthenticated) {
    currentStep.value = 'booking'
  }
})
</script>

<style scoped>
.home {
  min-height: 100vh;
}
</style>
