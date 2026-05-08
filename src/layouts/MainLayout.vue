<template>
  <el-container class="h-screen bg-gray-50 overflow-hidden">
    <!-- Sidebar -->
    <el-aside 
      :width="isCollapse ? '64px' : '240px'" 
      class="bg-[#1e293b] transition-all duration-300 relative border-r border-slate-700/50 shadow-xl !overflow-hidden"
    >
      <div class="h-16 flex items-center justify-center p-4">
        <div class="flex items-center space-x-2 overflow-hidden">
          <div class="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <el-icon class="text-white text-xl"><ElementPlus /></el-icon>
          </div>
          <span v-if="!isCollapse" class="text-white font-bold text-lg whitespace-nowrap animate-fade-in">
            Admin System
          </span>
        </div>
      </div>

      <el-menu
        :default-active="activeMenu"
        class="border-none !bg-transparent"
        :collapse="isCollapse"
        background-color="#1e293b"
        text-color="#94a3b8"
        active-text-color="#ffffff"
        router
      >
        <el-menu-item 
          v-for="item in menuItems" 
          :key="item.path" 
          :index="item.path"
          class="hover:!bg-slate-800/50 transition-colors"
        >
          <el-icon><component :is="item.icon" /></el-icon>
          <template #title>{{ t(`common.${item.lang}`) }}</template>
        </el-menu-item>
      </el-menu>
      
      <!-- Footer Toggle -->
      <div class="absolute bottom-4 left-0 right-0 px-4">
        <div 
          @click="isCollapse = !isCollapse"
          class="h-10 rounded-lg bg-slate-800/50 flex items-center justify-center cursor-pointer text-slate-400 hover:text-white transition-colors"
        >
          <el-icon><component :is="isCollapse ? 'Expand' : 'Fold'" /></el-icon>
        </div>
      </div>
    </el-aside>

    <el-container class="flex flex-col">
      <!-- Header -->
      <el-header class="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6 shadow-sm z-10">
        <div class="flex items-center space-x-4">
          <h2 class="text-lg font-semibold text-gray-800">{{ currentTitle }}</h2>
        </div>

        <div class="flex items-center space-x-6">
          <!-- Locale Switch -->
          <el-dropdown @command="handleLocaleChange">
            <span class="cursor-pointer flex items-center text-gray-600 hover:text-primary transition-colors">
              <el-icon class="mr-1"><Language /></el-icon>
              {{ locale === 'zh' ? '中文' : 'EN' }}
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="zh">中文</el-dropdown-item>
                <el-dropdown-item command="en">English</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>

          <!-- User Info -->
          <el-dropdown @command="handleUserCommand">
            <div class="flex items-center space-x-3 cursor-pointer group">
              <el-avatar :size="32" src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
              <div class="hidden sm:block">
                <p class="text-sm font-medium text-gray-700 group-hover:text-primary transition-colors">{{ userStore.userInfo?.name }}</p>
                <p class="text-xs text-slate-400">{{ t('roles.' + userStore.userInfo?.roleKey) }}</p>
              </div>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">{{ t('common.edit') }}</el-dropdown-item>
                <el-dropdown-item divided command="logout" class="!text-danger">{{ t('common.logout') }}</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- Main Content -->
      <el-main class="p-4 md:p-6 overflow-y-auto bg-gray-50">
        <router-view v-slot="{ Component }">
          <transition name="fade-transform" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useUserStore } from '@/store'
import { ElMessageBox, ElMessage } from 'element-plus'

const { t, locale } = useI18n()
const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const isCollapse = ref(false)

const checkMobile = () => {
  if (window.innerWidth < 768) {
    isCollapse.value = true
  }
}

onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})

const menuItems = [
  { path: '/', icon: 'HomeFilled', lang: 'dashboard' },
  { path: '/cms', icon: 'Document', lang: 'cms' },
  { path: '/forms', icon: 'List', lang: 'forms' },
  { path: '/roles', icon: 'UserFilled', lang: 'roles' },
  { path: '/columns', icon: 'Menu', lang: 'columns' },
  { path: '/settings', icon: 'Setting', lang: 'settings' },
]

const activeMenu = computed(() => route.path)
const currentTitle = computed(() => t(`common.${menuItems.find(i => i.path === route.path)?.lang || 'dashboard'}`))

const handleLocaleChange = (cmd: string) => {
  locale.value = cmd
  ElMessage.success(t('common.langSwitched'))
}

const handleUserCommand = (cmd: string) => {
  if(cmd === 'profile') {
    router.push('/roles')
    return
  }
  if (cmd === 'logout') {
    ElMessageBox.confirm(t('common.logout') + '?', t('common.confirm'), {
      confirmButtonText: t('common.confirm'),
      cancelButtonText: t('common.cancel'),
      type: 'warning'
    }).then(() => {
      userStore.logout()
      router.push('/login')
      ElMessage.success(t('common.logout') + ' success')
    })
  }
}
</script>

<style scoped>
.fade-transform-enter-active,
.fade-transform-leave-active {
  transition: all 0.3s ease;
}

.fade-transform-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}

.fade-transform-leave-to {
  opacity: 0;
  transform: translateX(30px);
}

.animate-fade-in {
  animation: fadeIn 0.3s ease-in-out;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

:deep(.el-menu-item.is-active) {
  background: linear-gradient(90deg, #409EFF33 0%, #409EFF11 100%) !important;
  border-right: 2px solid #409EFF;
}
</style>
