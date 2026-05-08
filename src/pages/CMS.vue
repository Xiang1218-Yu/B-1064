<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h2 class="text-2xl font-bold text-gray-800">{{ t('common.cms') }}</h2>
      <el-button type="primary" :icon="'Plus'" @click="handleAdd">{{ t('cms.publishNew') }}</el-button>
    </div>

    <!-- Filter Bar -->
    <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col sm:flex-row sm:flex-wrap gap-4">
      <el-input v-model="searchQuery" :placeholder="t('cms.searchTitle')" class="!w-full sm:!w-64" :prefix-icon="'Search'" />
      <el-select v-model="filterStatus" :placeholder="t('cms.status')" class="!w-full sm:!w-32">
        <el-option :label="t('common.all')" value="" />
        <el-option :label="t('common.published')" value="published" />
        <el-option :label="t('common.draft')" value="draft" />
      </el-select>
    </div>

    <!-- Article Table -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <el-table 
        :data="pagedData" 
        style="width: 100%" 
        v-loading="loading"
        header-cell-class-name="table-header-nowrap"
      >
        <el-table-column :label="t('cms.thumbnail')" width="100" align="left">
          <template #default="{ row }">
            <el-image :src="row.thumbnail" class="w-12 h-12 rounded-lg object-cover bg-gray-100" />
          </template>
        </el-table-column>
        <el-table-column prop="title" :label="t('cms.title')" min-width="250" show-overflow-tooltip align="center" />
        <el-table-column prop="author" :label="t('cms.author')" width="140" align="center" />
        <el-table-column prop="date" :label="t('cms.publishTime')" width="180" align="center" />
        <el-table-column :label="t('cms.recommend')" width="100" align="center">
          <template #default="{ row }">
            <el-switch v-model="row.isRecommend" size="small" />
          </template>
        </el-table-column>
        <el-table-column :label="t('cms.status')" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 'published' ? 'success' : 'info'">
              {{ row.status === 'published' ? t('common.published') : t('common.draft') }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="t('common.action')" width="180" fixed="right" align="center">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEdit(row)">{{ t('common.edit') }}</el-button>
            <el-button link type="danger" @click="handleDelete(row)">{{ t('common.delete') }}</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="p-4 flex justify-end overflow-x-auto">
        <el-pagination 
          v-model:current-page="currentPage" 
          v-model:page-size="pageSize"
          :total="articles.length"
          layout="total, prev, pager, next"
          background
          class="!flex-wrap"
        />
      </div>
    </div>

    <!-- Editor Dialog -->
    <el-dialog 
      v-model="dialogVisible" 
      :title="isEdit ? t('cms.editContent') : t('cms.publishNew')" 
      width="90%" 
      destroy-on-close
      class="cms-dialog !rounded-2xl overflow-hidden !max-w-[1000px]"
    >
      <el-form :model="form" label-position="top" class="p-6">
        <div class="grid grid-cols-1 md:grid-cols-12 gap-8">
          <!-- Left: Main Content Area -->
          <div class="md:col-span-8 space-y-6">
            <el-form-item :label="t('cms.title')" required class="!mb-0">
              <el-input v-model="form.title" :placeholder="t('cms.publishNew')" size="large" />
            </el-form-item>
            <el-form-item :label="t('cms.subtitle')" class="!mb-0">
              <el-input v-model="form.subtitle" :placeholder="t('cms.subtitle')" />
            </el-form-item>
            <el-form-item :label="t('cms.intro')" class="!mb-0">
              <el-input v-model="form.intro" type="textarea" :rows="3" :placeholder="t('cms.intro')" />
            </el-form-item>
            <el-form-item :label="t('cms.content')" required class="!mb-0">
              <el-input v-model="form.content" type="textarea" :rows="12" :placeholder="t('cms.content')" />
            </el-form-item>
          </div>

          <!-- Right: Sidebar Settings -->
          <div class="md:col-span-4 space-y-6">
            <!-- Cover Upload -->
            <el-form-item :label="t('cms.coverImage')">
              <div 
                class="w-full h-48 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center bg-gray-50 hover:border-primary transition-colors cursor-pointer overflow-hidden relative group"
                @click="fileInput?.click()"
              >
                <img v-if="form.thumbnail" :src="form.thumbnail" class="w-full h-full object-cover transition-transform group-hover:scale-105" />
                <div v-else class="text-center p-4">
                  <el-icon class="text-4xl text-gray-400 mb-2"><Picture /></el-icon>
                  <p class="text-xs text-gray-500">{{ t('cms.clickUpload') }}</p>
                </div>
                <input 
                  type="file" 
                  ref="fileInput" 
                  class="hidden" 
                  accept="image/*" 
                  @change="onFileChange" 
                />
              </div>
            </el-form-item>

            <!-- Publisher Info -->
            <div class="bg-gray-50 p-5 rounded-2xl border border-gray-100 space-y-4">
              <el-form-item :label="t('cms.author')" class="!mb-0">
                <el-input v-model="form.author" prefix-icon="User" />
              </el-form-item>
              <el-form-item :label="t('cms.publishTime')" class="!mb-0">
                <el-date-picker v-model="form.date" type="datetime" class="!w-full" />
              </el-form-item>
            </div>

            <!-- Settings -->
            <div class="bg-primary/5 p-5 rounded-2xl border border-primary/10 space-y-4">
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-700">{{ t('cms.homeRecommend') }}</span>
                <el-switch v-model="form.isRecommend" />
              </div>
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-700">{{ t('cms.showOnHome') }}</span>
                <el-switch v-model="form.isHome" />
              </div>
            </div>
          </div>
        </div>
      </el-form>
      <template #footer>
        <div class="flex justify-between items-center w-full px-4">
          <el-button @click="dialogVisible = false" round>{{ t('common.cancel') }}</el-button>
          <div class="space-x-4">
            <el-button type="info" plain @click="saveDraft" round>{{ t('cms.saveDraft') }}</el-button>
            <el-button type="primary" @click="handleSave" class="!px-10" round>{{ t('cms.publishNow') }}</el-button>
          </div>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessage, ElMessageBox } from 'element-plus'

const { t } = useI18n()

const loading = ref(false)
const searchQuery = ref('')
const filterStatus = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const dialogVisible = ref(false)
const isEdit = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

const onFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files[0]) {
    const file = target.files[0]
    const reader = new FileReader()
    reader.onload = (event) => {
      form.thumbnail = event.target?.result as string
    }
    reader.readAsDataURL(file)
  }
}

const articles = ref([
  { id: 1, title: '2024年全球科技趋势深度解析', author: '管理小助手', date: '2024-02-03 14:30', status: 'published', isRecommend: true, thumbnail: 'https://picsum.photos/200/200?random=1' },
  { id: 2, title: 'Vue 3 高级组件开发实战指南', author: '技术主管', date: '2024-02-02 09:15', status: 'published', isRecommend: false, thumbnail: 'https://picsum.photos/200/200?random=2' },
  { id: 3, title: '如何利用 AI 提升团队开发效率', author: '创新实验室', date: '2024-02-01 18:00', status: 'draft', isRecommend: false, thumbnail: 'https://picsum.photos/200/200?random=3' },
  { id: 4, title: '现代化 CSS 架构方案探索', author: '前端专家', date: '2024-01-30 11:20', status: 'published', isRecommend: true, thumbnail: 'https://picsum.photos/200/200?random=4' },
])

const pagedData = computed(() => {
  return articles.value
    .filter(a => a.title.includes(searchQuery.value))
    .filter(a => !filterStatus.value || a.status === filterStatus.value)
})

const initialForm = {
  title: '',
  subtitle: '',
  author: 'Admin',
  date: new Date(),
  isRecommend: false,
  isHome: true,
  thumbnail: '',
  intro: '',
  content: ''
}

const form = reactive({ ...initialForm })

const handleAdd = () => {
  isEdit.value = false
  Object.assign(form, initialForm)
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  isEdit.value = true
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm(
    t('cms.deleteConfirm', { title: row.title }),
    t('common.warning'),
    {
      confirmButtonText: t('common.confirm'),
      cancelButtonText: t('common.cancel'),
      type: 'warning',
    }
  ).then(() => {
    articles.value = articles.value.filter(a => a.id !== row.id)
    ElMessage.success('已成功从云端删除')
  })
}

const handleSave = () => {
  if (!form.title) return ElMessage.warning('请输入标题')
  
  const articleData = {
    ...form,
    status: 'published',
    date: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-')
  }

  if (isEdit.value) {
    const index = articles.value.findIndex(a => a.id === (form as any).id)
    if (index !== -1) {
      articles.value[index] = { ...articles.value[index], ...articleData }
      ElMessage.success('修改已生效并发布')
    }
  } else {
    articles.value.unshift({
      ...articleData,
      id: Date.now()
    } as any)
    ElMessage.success('新内容发布成功')
  }
  dialogVisible.value = false
}

const saveDraft = () => {
  if (!form.title) return ElMessage.warning('标题是保存草稿的最小要求')

  const articleData = {
    ...form,
    status: 'draft',
    date: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-')
  }

  if (isEdit.value) {
    const index = articles.value.findIndex(a => a.id === (form as any).id)
    if (index !== -1) {
      articles.value[index] = { ...articles.value[index], ...articleData }
      ElMessage.info('草稿已更新')
    }
  } else {
    articles.value.unshift({
      ...articleData,
      id: Date.now()
    } as any)
    ElMessage.info('草稿已保存')
  }
  dialogVisible.value = false
}
</script>

<style scoped>
:deep(.el-table) {
  --el-table-header-bg-color: transparent;
}
:deep(.el-dialog__header) {
  margin-right: 0;
  padding-bottom: 0;
}
:deep(.table-header-nowrap) .cell {
  white-space: nowrap !important;
  word-break: keep-all !important;
}
</style>
