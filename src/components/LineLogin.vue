<template>
  <div class="line-login-container">
    <div class="login-card">
      <div class="login-header">
        <img src="/line-logo.svg" alt="LINE" class="line-logo" />
        <h2>เชื่อมต่อบัญชี LINE</h2>
        <p class="subtitle">เพื่อรับการแจ้งเตือนการจองผ่าน LINE</p>
      </div>

      <div v-if="authStore.error" class="error-message">
        <span>{{ authStore.error }}</span>
        <button @click="authStore.clearError" class="close-btn">&times;</button>
      </div>

      <div class="login-content">
        <div v-if="!authStore.isAuthenticated" class="login-section">
          <button
            @click="handleLineLogin"
            :disabled="authStore.isLoading"
            class="line-login-btn"
          >
            <span v-if="authStore.isLoading" class="loading-spinner"></span>
            <img v-else src="/line-icon.svg" alt="LINE" class="btn-icon" />
            {{
              authStore.isLoading
                ? "กำลังเข้าสู่ระบบ..."
                : "เข้าสู่ระบบด้วย LINE"
            }}
          </button>

          <div class="login-info">
            <h3>ทำไมต้องเชื่อมต่อ LINE?</h3>
            <ul>
              <li>รับการแจ้งเตือนการจองทันที</li>
              <li>ไม่พลาดการนัดหมายสำคัญ</li>
              <li>ปลอดภัยและเชื่อถือได้</li>
            </ul>
          </div>
        </div>

        <div v-else class="connected-section">
          <div class="success-icon">✓</div>
          <h3>เชื่อมต่อสำเร็จแล้ว!</h3>
          <div v-if="authStore.user" class="user-info">
            <p><strong>ชื่อ:</strong> {{ authStore.user.name }}</p>
            <p><strong>อีเมล:</strong> {{ authStore.user.email }}</p>
            <p v-if="authStore.isLineConnected" class="line-status connected">
              <span class="status-icon">✓</span> LINE เชื่อมต่อแล้ว
            </p>
            <p v-else class="line-status not-connected">
              <span class="status-icon">⚠</span> LINE ยังไม่เชื่อมต่อ
            </p>
          </div>

          <div class="action-buttons">
            <button @click="$emit('continue')" class="continue-btn">
              ดำเนินการต่อ
            </button>
            <button @click="authStore.logout" class="logout-btn">
              ออกจากระบบ
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";
import { apiService } from "../services/api";
import liff from "@line/liff";

// Emits
defineEmits<{
  continue: [];
}>();

// Stores
const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();

// Methods
function handleLineLogin() {
  console.log("handleLineLogin");

  const liffId = "2008191948-jLKR6X8a";

  liff.init({
    liffId: liffId,
  }).then(() => {
    liff.login();
    console.log("liffId", liffId);
 
  }).catch((err) => {
    console.error(err);
  });

  // const loginUrl = apiService.getLineLoginUrl();
  // console.log("loginUrl", loginUrl);

  // window.location.href = loginUrl;
}

// Handle LINE callback
onMounted(async () => {
  const code = route.query.code as string;
  const state = route.query.state as string;

  if (code && state) {
    // Verify state
    const storedState = localStorage.getItem("line_login_state");
    if (state !== storedState) {
      authStore.error = "Invalid state parameter";
      return;
    }

    // Exchange code for token
    const success = await authStore.loginWithCode(code);

    if (success) {
      // Clear URL parameters
      router.replace({ query: {} });
    }

    // Clean up
    localStorage.removeItem("line_login_state");
  }
});
</script>

<style scoped>
.line-login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #00b900 0%, #00c300 100%);
  padding: 20px;
}

.login-card {
  background: white;
  border-radius: 16px;
  padding: 40px;
  max-width: 480px;
  width: 100%;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.line-logo {
  height: 60px;
  margin-bottom: 20px;
}

.login-header h2 {
  color: #333;
  margin: 0 0 10px 0;
  font-size: 24px;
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

.close-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #c33;
}

.line-login-btn {
  width: 100%;
  background: #00b900;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 16px 24px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  transition: background-color 0.2s;
  margin-bottom: 30px;
}

.line-login-btn:hover:not(:disabled) {
  background: #009900;
}

.line-login-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-icon {
  height: 24px;
  width: 24px;
}

.loading-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid transparent;
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.login-info {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 20px;
}

.login-info h3 {
  margin: 0 0 15px 0;
  color: #333;
  font-size: 18px;
}

.login-info ul {
  margin: 0;
  padding-left: 20px;
  color: #666;
}

.login-info li {
  margin-bottom: 8px;
}

.connected-section {
  text-align: center;
}

.success-icon {
  width: 80px;
  height: 80px;
  background: #00b900;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
  font-weight: bold;
  margin: 0 auto 20px;
}

.connected-section h3 {
  color: #333;
  margin: 0 0 20px 0;
  font-size: 24px;
}

.user-info {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
  text-align: left;
}

.user-info p {
  margin: 0 0 10px 0;
  color: #333;
}

.line-status {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
}

.line-status.connected {
  color: #00b900;
}

.line-status.not-connected {
  color: #ff9500;
}

.status-icon {
  font-weight: bold;
}

.action-buttons {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.continue-btn {
  background: #00b900;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 12px 24px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.continue-btn:hover {
  background: #009900;
}

.logout-btn {
  background: #f8f9fa;
  color: #666;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 12px 24px;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s;
}

.logout-btn:hover {
  background: #e9ecef;
  color: #333;
}

@media (max-width: 640px) {
  .login-card {
    padding: 30px 20px;
  }

  .action-buttons {
    flex-direction: column;
  }
}
</style>
