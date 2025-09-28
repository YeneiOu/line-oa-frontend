import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Callback from '../views/Callback.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: Home
    },
    {
      path: '/callback',
      name: 'Callback',
      component: Callback
    }
  ]
})

// Navigation guard for authentication
router.beforeEach((to, _from, next) => {
  // Allow callback route without authentication
  if (to.name === 'Callback') {
    next()
    return
  }
  
  // For other routes, continue normally
  next()
})

export default router
