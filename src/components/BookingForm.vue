<template>
  <div class="booking-container">
    <div class="booking-card">
      <div class="booking-header">
        <h2>จองบริการ</h2>
        <p class="subtitle">กรอกข้อมูลเพื่อยืนยันการจอง</p>
      </div>

      <div v-if="error" class="error-message">
        <span>{{ error }}</span>
        <button @click="clearError" class="close-btn">&times;</button>
      </div>

      <div v-if="successMessage" class="success-message">
        <div class="success-icon">✓</div>
        <h3>จองสำเร็จแล้ว!</h3>
        <p>{{ successMessage }}</p>
        <div class="notification-info">
          <div class="notification-icon">
            <img src="/line-icon.svg" alt="LINE" />
          </div>
          <p>คุณจะได้รับการแจ้งเตือนผ่าน LINE ในอีกสักครู่</p>
        </div>
        <button @click="resetForm" class="new-booking-btn">
          จองใหม่อีกครั้ง
        </button>
      </div>

      <form v-else @submit.prevent="handleSubmit" class="booking-form">
        <div class="form-group">
          <label for="name">ชื่อ-นามสกุล *</label>
          <input
            id="name"
            v-model="formData.name"
            type="text"
            required
            placeholder="กรอกชื่อ-นามสกุล"
            :disabled="isLoading"
          />
        </div>

        <div class="form-group">
          <label for="email">อีเมล *</label>
          <input
            id="email"
            v-model="formData.email"
            type="email"
            required
            placeholder="example@email.com"
            :disabled="isLoading"
          />
        </div>

        <div class="form-group">
          <label for="phone">เบอร์โทรศัพท์ *</label>
          <input
            id="phone"
            v-model="formData.phone"
            type="tel"
            required
            placeholder="08X-XXX-XXXX"
            :disabled="isLoading"
          />
        </div>

        <div class="form-group">
          <label for="service">ประเภทบริการ *</label>
          <select
            id="service"
            v-model="formData.service"
            required
            :disabled="isLoading"
          >
            <option value="">เลือกประเภทบริการ</option>
            <option value="consultation">ปรึกษา</option>
            <option value="treatment">รักษา</option>
            <option value="checkup">ตรวจสุขภาพ</option>
            <option value="vaccination">ฉีดวัคซีน</option>
            <option value="other">อื่นๆ</option>
          </select>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="date">วันที่ *</label>
            <input
              id="date"
              v-model="formData.date"
              type="date"
              required
              :min="minDate"
              :disabled="isLoading"
            />
          </div>

          <div class="form-group">
            <label for="time">เวลา *</label>
            <select
              id="time"
              v-model="formData.time"
              required
              :disabled="isLoading"
            >
              <option value="">เลือกเวลา</option>
              <option value="09:00">09:00</option>
              <option value="10:00">10:00</option>
              <option value="11:00">11:00</option>
              <option value="14:00">14:00</option>
              <option value="15:00">15:00</option>
              <option value="16:00">16:00</option>
              <option value="17:00">17:00</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label for="notes">หมายเหตุ</label>
          <textarea
            id="notes"
            v-model="formData.notes"
            placeholder="ข้อมูลเพิ่มเติม (ถ้ามี)"
            rows="3"
            :disabled="isLoading"
          ></textarea>
        </div>

        <div class="line-notification-info">
          <div class="info-icon">ℹ️</div>
          <div class="info-content">
            <p><strong>การแจ้งเตือนผ่าน LINE</strong></p>
            <p>หลังจากยืนยันการจอง คุณจะได้รับข้อความแจ้งเตือนผ่าน LINE ทันที</p>
          </div>
        </div>

        <div class="form-actions">
          <button
            type="button"
            @click="$emit('back')"
            class="back-btn"
            :disabled="isLoading"
          >
            ย้อนกลับ
          </button>
          <button
            type="submit"
            class="submit-btn"
            :disabled="isLoading || !isFormValid"
          >
            <span v-if="isLoading" class="loading-spinner"></span>
            {{ isLoading ? 'กำลังจอง...' : 'ยืนยันการจอง' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import { apiService, type BookingData } from '../services/api'

// Emits
defineEmits<{
  back: []
}>()

// Stores
const authStore = useAuthStore()

// State
const isLoading = ref(false)
const error = ref<string | null>(null)
const successMessage = ref<string | null>(null)

const formData = ref<BookingData>({
  name: '',
  email: '',
  phone: '',
  service: '',
  date: '',
  time: '',
  notes: ''
})

// Computed
const minDate = computed(() => {
  const today = new Date()
  return today.toISOString().split('T')[0]
})

const isFormValid = computed(() => {
  return formData.value.name &&
         formData.value.email &&
         formData.value.phone &&
         formData.value.service &&
         formData.value.date &&
         formData.value.time
})

// Methods
function clearError() {
  error.value = null
}

function resetForm() {
  formData.value = {
    name: '',
    email: '',
    phone: '',
    service: '',
    date: '',
    time: '',
    notes: ''
  }
  successMessage.value = null
  error.value = null
}

async function handleSubmit() {
  if (!authStore.token) {
    error.value = 'กรุณาเข้าสู่ระบบก่อน'
    return
  }

  isLoading.value = true
  error.value = null

  try {
    const response = await apiService.submitBooking(formData.value, authStore.token)
    
    if (response.success) {
      successMessage.value = `การจองของคุณได้รับการยืนยันแล้ว รหัสการจอง: ${response.bookingId}`
    } else {
      error.value = response.message || 'เกิดข้อผิดพลาดในการจอง'
    }
  } catch (err) {
    error.value = 'เกิดข้อผิดพลาดในการเชื่อมต่อ'
  } finally {
    isLoading.value = false
  }
}

// Initialize form with user data
onMounted(() => {
  if (authStore.user) {
    formData.value.name = authStore.user.name || ''
    formData.value.email = authStore.user.email || ''
  }
})
</script>

<style scoped>
.booking-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.booking-card {
  background: white;
  border-radius: 16px;
  padding: 40px;
  max-width: 600px;
  width: 100%;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
}

.booking-header {
  text-align: center;
  margin-bottom: 30px;
}

.booking-header h2 {
  color: #333;
  margin: 0 0 10px 0;
  font-size: 28px;
  font-weight: 600;
}

.subtitle {
  color: #666;
  margin: 0;
  font-size: 16px;
}

.error-message {
  background: #fee;
  border: 1px solid #fcc;
  border-radius: 8px;
  padding: 12px 16px;
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #c33;
}

.success-message {
  text-align: center;
  padding: 20px;
}

.success-icon {
  width: 80px;
  height: 80px;
  background: #00B900;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
  font-weight: bold;
  margin: 0 auto 20px;
}

.success-message h3 {
  color: #333;
  margin: 0 0 10px 0;
  font-size: 24px;
}

.success-message p {
  color: #666;
  margin-bottom: 20px;
}

.notification-info {
  background: #f0f8f0;
  border: 1px solid #d4edda;
  border-radius: 8px;
  padding: 16px;
  margin: 20px 0;
  display: flex;
  align-items: center;
  gap: 12px;
}

.notification-icon img {
  height: 24px;
  width: 24px;
}

.notification-info p {
  margin: 0;
  color: #155724;
  font-weight: 500;
}

.new-booking-btn {
  background: #667eea;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 12px 24px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.new-booking-btn:hover {
  background: #5a6fd8;
}

.close-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #c33;
}

.booking-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.form-group label {
  font-weight: 600;
  color: #333;
  font-size: 14px;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 12px 16px;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 0.2s;
  background: white;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #667eea;
}

.form-group input:disabled,
.form-group select:disabled,
.form-group textarea:disabled {
  background: #f8f9fa;
  color: #6c757d;
}

.form-group textarea {
  resize: vertical;
  min-height: 80px;
}

.line-notification-info {
  background: #e7f3ff;
  border: 1px solid #b3d9ff;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.info-icon {
  font-size: 20px;
  flex-shrink: 0;
}

.info-content p {
  margin: 0 0 5px 0;
  color: #0066cc;
}

.info-content p:last-child {
  margin-bottom: 0;
  font-size: 14px;
  opacity: 0.8;
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: space-between;
  margin-top: 10px;
}

.back-btn {
  background: #f8f9fa;
  color: #666;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 14px 24px;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s;
  flex: 1;
}

.back-btn:hover:not(:disabled) {
  background: #e9ecef;
  color: #333;
}

.submit-btn {
  background: #667eea;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 14px 24px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
  flex: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.submit-btn:hover:not(:disabled) {
  background: #5a6fd8;
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid transparent;
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@media (max-width: 640px) {
  .booking-card {
    padding: 30px 20px;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .form-actions {
    flex-direction: column;
  }
}
</style>
