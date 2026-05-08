<template>
  <div class="space-y-6">
    <!-- Header Welcome -->
    <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
      <div class="flex items-center space-x-4">
        <div class="p-3 bg-primary/10 rounded-xl">
          <el-icon class="text-3xl text-primary"><User /></el-icon>
        </div>
        <div>
          <h1 class="text-2xl font-bold text-gray-800">{{ t('dashboard.welcome') }}, {{ t('roles.' + userStore.userInfo?.roleKey) }} ({{ userStore.userInfo?.name }})</h1>
          <p class="text-slate-500">{{ t('common.today') }} {{ currentDate }}，{{ t('dashboard.welcomeDesc') }}</p>
        </div>
      </div>
      <div class="flex space-x-3">
        <el-button type="primary" plain round @click="reportVisible = true">{{ t('dashboard.viewReport') }}</el-button>
        <el-button type="primary" round @click="handleQuickPublish">{{ t('dashboard.quickPublish') }}</el-button>
      </div>
    </div>

    <!-- Report Dialog -->
    <el-dialog
      v-model="reportVisible"
      :title="t('dashboard.reportTitle')"
      width="90%"
      class="!rounded-2xl !max-w-[700px]"
    >
      <div class="space-y-6">
        <div class="grid grid-cols-2 gap-4">
          <div class="bg-blue-50 p-4 rounded-xl border border-blue-100">
            <p class="text-xs text-blue-600">{{ t('dashboard.healthScore') }}</p>
            <el-progress :percentage="85" status="success" stroke-width="12" class="mt-2" />
          </div>
          <div class="bg-purple-50 p-4 rounded-xl border border-purple-100">
            <p class="text-xs text-purple-600">{{ t('dashboard.userStickiness') }}</p>
            <el-progress :percentage="62" stroke-width="12" class="mt-2" />
          </div>
        </div>
        
        <div class="bg-gray-50 p-6 rounded-xl border border-gray-100 flex flex-col items-center justify-center min-h-[160px]">
          <el-empty :description="t('dashboard.emptyChart')" :image-size="60" />
        </div>

        <div class="text-xs text-gray-500 leading-relaxed">
          <p>{{ t('dashboard.syncTip') }}</p>
        </div>
      </div>
      <template #footer>
        <el-button @click="reportVisible = false">{{ t('common.cancel') }}</el-button>
      </template>
    </el-dialog>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <div v-for="stat in stats" :key="stat.lang" class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
        <div class="flex justify-between items-start">
          <div>
            <p class="text-sm font-medium text-slate-500">{{ t(`dashboard.${stat.lang}`) }}</p>
            <h3 class="text-2xl font-bold text-gray-800 mt-1">{{ stat.value }}</h3>
            <div class="mt-2 flex items-center text-xs">
              <span :class="stat.trend > 0 ? 'text-success' : 'text-danger'" class="font-bold flex items-center">
                <el-icon><component :is="stat.trend > 0 ? 'CaretTop' : 'CaretBottom'" /></el-icon>
                {{ Math.abs(stat.trend) }}%
              </span>
              <span class="text-slate-400 ml-1">{{ t('dashboard.lastWeek') }}</span>
            </div>
          </div>
          <div :class="stat.color" class="p-3 rounded-xl bg-opacity-10">
            <el-icon :class="stat.textColor" class="text-2xl"><component :is="stat.icon" /></el-icon>
          </div>
        </div>
      </div>
    </div>

    <!-- Content Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div class="flex items-center justify-between mb-6">
          <h3 class="font-bold text-gray-800">{{ t('dashboard.recentPosts') }}</h3>
          <!-- <el-button link>{{ t('dashboard.viewAll') }}</el-button> -->
        </div>
        <el-table :data="recentPosts" style="width: 100%">
          <el-table-column prop="title" :label="t('cms.title')" min-width="180" />
          <el-table-column prop="author" :label="t('cms.author')" width="100" />
          <el-table-column prop="date" :label="t('cms.publishTime')" width="120" />
          <el-table-column prop="status" :label="t('cms.status')" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === '已发布' ? 'success' : 'info'">{{ row.status === '已发布' ? t('common.published') : t('common.draft') }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div class="flex items-center justify-between mb-6">
          <h3 class="font-bold text-gray-800">{{ t('dashboard.recentSubmissions') }}</h3>
          <el-button link @click="router.push('/forms')">{{ t('dashboard.manage') }}</el-button>
        </div>
        <div class="space-y-4">
          <div v-for="item in recentForms" :key="item.id" class="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
            <el-avatar :size="32" :src="item.avatar" />
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-gray-800 truncate">{{ item.name }}</p>
              <p class="text-xs text-slate-500 truncate">{{ item.content }}</p>
            </div>
            <span class="text-[10px] text-slate-400">{{ item.time }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useUserStore } from '@/store'

const { t, locale } = useI18n()
const router = useRouter()
const userStore = useUserStore()

const reportVisible = ref(false)
const currentDate = computed(() => {
  return new Date().toLocaleDateString(locale.value === 'zh' ? 'zh-CN' : 'en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric', 
    weekday: 'long' 
  })
})

const handleQuickPublish = () => {
  router.push('/cms')
}

const stats = [
  { lang: 'posts', value: '1,284', trend: 12, icon: 'Document', color: 'bg-primary', textColor: 'text-primary' },
  { lang: 'visits', value: '42.5k', trend: 8, icon: 'View', color: 'bg-success', textColor: 'text-success' },
  { lang: 'submissions', value: '156', trend: -3, icon: 'List', color: 'bg-warning', textColor: 'text-warning' },
  { lang: 'dashboard', value: '98%', trend: 2, icon: 'PieChart', color: 'bg-danger', textColor: 'text-danger' },
]

const recentPosts = [
  { title: '如何使用 Vue 3 打造企业级后台', author: 'Admin', date: '2024-02-01', status: '已发布' },
  { title: '深入浅出 Tailwind CSS 布局技巧', author: 'Editor', date: '2024-02-02', status: '已发布' },
  { title: '2024年 Web 开发新趋势展望', author: 'Admin', date: '2024-02-03', status: '草稿' },
]

const recentForms = [
  { id: 1, name: '王小明', content: '我想咨询企业版定制服务...', time: '10分钟前', avatar: '' },
  { id: 2, name: '李华', content: '产品可以试用吗？', time: '1小时前', avatar: '' },
  { id: 3, name: '张强', content: '关于 API 对接的问题...', time: '2小时前', avatar: '' },
]
</script>
