<template>
  <div class="min-h-screen bg-gradient-soft flex items-center justify-center p-4">
    <div class="glass-effect w-full max-w-md p-8 rounded-2xl shadow-2xl space-y-8 animate-fade-in">
      <div class="text-center">
        <h2 class="text-3xl font-extrabold text-gray-900 tracking-tight">
          {{ t('common.login') }}
        </h2>
        <p class="mt-2 text-sm text-gray-600">
          {{ t('common.welcome') }}
        </p>
      </div>
      
      <el-form :model="loginForm" :rules="rules" ref="loginFormRef" class="space-y-6">
        <el-form-item prop="username">
          <el-input 
            v-model="loginForm.username" 
            :placeholder="t('common.userPlaceholder')" 
            size="large"
            :prefix-icon="'User'"
          />
        </el-form-item>
        <el-form-item prop="password">
          <el-input 
            v-model="loginForm.password" 
            type="password" 
            :placeholder="t('common.passPlaceholder')" 
            size="large"
            show-password
            :prefix-icon="'Lock'"
          />
        </el-form-item>
        
        <el-button 
          type="primary" 
          size="large" 
          class="w-full !rounded-xl !h-12 text-lg font-semibold transition-all hover:scale-[1.02]" 
          :loading="loading"
          @click="handleLogin"
        >
          {{ t('common.login') }}
        </el-button>
      </el-form>

      <div class="flex justify-center space-x-4">
        <el-button link @click="toggleLocale">
          {{ locale === 'zh' ? 'English' : '中文' }}
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useUserStore } from '@/store'
import { ElMessage } from 'element-plus'

const { t, locale } = useI18n()
const router = useRouter()
const userStore = useUserStore()

const loginFormRef = ref()
const loading = ref(false)

const loginForm = reactive({
  username: '',
  password: ''
})

const rules = computed(() => ({
  username: [{ required: true, message: t('common.usernameRequired'), trigger: 'blur' }],
  password: [{ required: true, message: t('common.passwordRequired'), trigger: 'blur' }]
}))

const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  await loginFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      loading.value = true
      // 模拟登录逻辑
      setTimeout(() => {
        if (loginForm.username === 'admin' && loginForm.password === '123456') {
          userStore.setToken('mock-token-admin')
          userStore.setUserInfo({ name: 'admin', roleKey: 'superAdmin' })
          ElMessage.success(t('common.loginSuccess'))
          router.push('/')
        } else if (loginForm.username === 'user' && loginForm.password === '123456') {
          userStore.setToken('mock-token-user')
          userStore.setUserInfo({ name: 'user', roleKey: 'admin' })
          ElMessage.success(t('common.loginSuccess'))
          router.push('/')
        } else {
          ElMessage.error(t('common.loginError'))
        }
        loading.value = false
      }, 1000)
    }
  })
}

const toggleLocale = () => {
  locale.value = locale.value === 'zh' ? 'en' : 'zh'
}
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.5s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
