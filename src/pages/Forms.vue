<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-2xl font-bold text-gray-800">{{ t('forms.title') }}</h2>
        <p class="text-slate-500 text-sm mt-1">{{ t('forms.desc') }}</p>
      </div>
      <el-button type="primary" :icon="'Setting'" @click="configVisible = true">{{ t('forms.config') }}</el-button>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div v-for="stat in summaryStats" :key="stat.label" 
        class="p-5 rounded-2xl border flex items-center justify-center gap-6 transition-all hover:shadow-sm" 
        :class="stat.colorClass">
        <div class="p-3 rounded-xl text-white shadow-sm shrink-0" :class="stat.iconBg">
          <el-icon class="text-xl"><component :is="stat.icon" /></el-icon>
        </div>
        <div class="flex items-center gap-3">
          <span class="text-sm text-slate-500 whitespace-nowrap">{{ t(stat.label) }}</span>
          <span class="text-2xl font-bold leading-none" :class="stat.textClass">{{ stat.value }}</span>
          <span class="text-xs text-slate-400 whitespace-nowrap">{{ t('common.unit') }}</span>
        </div>
      </div>
    </div>

    <!-- Data Table -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-2 overflow-hidden">
      <el-table 
        :data="submissions" 
        style="width: 100%" 
        :row-class-name="tableRowClassName"
        header-cell-class-name="table-header-nowrap"
      >
        <el-table-column prop="name" :label="t('forms.name')" width="140" align="left" />
        <el-table-column prop="phone" :label="t('forms.phone')" width="160" align="center" />
        <el-table-column prop="content" :label="t('forms.content')" min-width="250" show-overflow-tooltip align="center" />
        <el-table-column 
          v-for="cf in customFieldsData" 
          :key="cf.key" 
          :prop="cf.key" 
          :label="cf.label" 
          min-width="150"
          align="center"
        />
        <el-table-column prop="time" :label="t('forms.time')" width="180" align="center" />
        <el-table-column :label="t('forms.antiSpam')" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="row.isValid ? 'success' : 'danger'" size="small">
              {{ row.isValid ? t('forms.pass') : t('forms.risk') }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="t('common.action')" width="200" fixed="right" align="center">
          <template #default="{ row, $index }">
            <el-button link type="primary" @click="handleView(row)">{{ t('dashboard.manage') }}</el-button>
            <el-button v-if="!row.isRead" link type="success" @click="handleMarkRead(row)">{{ t('forms.markRead') }}</el-button>
            <el-button link type="danger" @click="handleDelete($index)">{{ t('common.delete') }}</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- Config Dialog -->
    <el-dialog v-model="configVisible" :title="t('forms.configTitle')" width="90%" class="!rounded-2xl !max-w-[600px]">

      <div class="space-y-4">
        <div class="bg-gray-50 p-3 rounded-lg flex items-center justify-between text-sm text-gray-500">
          <span>{{ t('forms.configTip') }}</span>
          <el-tag type="info" size="small">{{ t('forms.notErasable') }}</el-tag>
        </div>
        
        <div v-for="(field, index) in customFields" :key="index" class="flex items-center space-x-3 bg-white p-3 border border-gray-100 rounded-lg shadow-sm">
          <el-input v-model="field.label" :placeholder="t('forms.fieldName')" class="!flex-1" />
          <el-select v-model="field.type" class="!w-32">
            <el-option :label="t('forms.text')" value="text" />
            <el-option :label="t('forms.select')" value="select" />
          </el-select>
          <el-button type="danger" link :icon="'Delete'" @click="removeField(index)" />
        </div>
        
        <el-button type="primary" plain class="w-full !border-dashed" @click="addField">
          {{ t('forms.addField') }}
        </el-button>
      </div>
      <template #footer>
        <el-button @click="configVisible = false">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" @click="saveConfig">{{ t('forms.apply') }}</el-button>
      </template>
    </el-dialog>

    <!-- Detail Dialog -->
    <el-dialog v-model="detailVisible" :title="t('dashboard.recentSubmissions')" width="90%" class="!rounded-2xl !max-w-[500px]">
      <el-descriptions v-if="activeRow" :column="1" border>
        <el-descriptions-item :label="t('forms.name')">{{ activeRow.name }}</el-descriptions-item>
        <el-descriptions-item :label="t('forms.phone')">{{ activeRow.phone }}</el-descriptions-item>
        <el-descriptions-item :label="t('forms.time')">{{ activeRow.time }}</el-descriptions-item>
        <el-descriptions-item :label="t('forms.content')">{{ activeRow.content }}</el-descriptions-item>
        <el-descriptions-item v-for="cf in customFieldsData" :key="cf.key" :label="cf.label">
          {{ activeRow[cf.key] || '-' }}
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button type="primary" @click="detailVisible = false" round class="w-full">{{ t('common.confirm') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessage, ElMessageBox } from 'element-plus'
const { t } = useI18n()
const configVisible = ref(false)
const detailVisible = ref(false)
const activeRow = ref<any>(null)

// 模拟已提交数据
const submissions = ref([
  { id: 1, name: '陈先生', phone: '138****5522', content: '请问周末可以看房吗？', source: '百度', time: '2024-02-03 15:20', isValid: true, isRead: false },
  { id: 2, name: '林女士', phone: '159****8844', content: '关于报价单的细节...', source: '抖音', time: '2024-02-03 14:05', isValid: true, isRead: true },
  { id: 3, name: 'Unknown', phone: '18888888888', content: 'Spam Message...', source: 'Direct', time: '2024-02-03 12:00', isValid: false, isRead: true },
])

const summaryStats = computed(() => [
  { label: 'forms.total', value: '2,584', icon: 'User', iconBg: 'bg-primary', colorClass: 'bg-primary/5 border-primary/20', textClass: 'text-primary' },
  { label: 'forms.today', value: '12', icon: 'Check', iconBg: 'bg-success', colorClass: 'bg-success/5 border-success/20', textClass: 'text-success' },
  { label: 'forms.unread', value: submissions.value.filter(s => !s.isRead).length, icon: 'Message', iconBg: 'bg-warning', colorClass: 'bg-warning/5 border-warning/20', textClass: 'text-warning' }
])

const customFields = ref<any[]>([])
const customFieldsData = ref<any[]>([])

onMounted(() => {
  const saved = localStorage.getItem('form_custom_fields')
  if (saved) {
    customFields.value = JSON.parse(saved)
    customFieldsData.value = [...customFields.value]
  } else {
    // 默认初始字段
    customFields.value = [{ label: '咨询来源', type: 'select', key: 'source' }]
    customFieldsData.value = [{ label: '咨询来源', key: 'source' }]
  }
})

const addField = () => {
  customFields.value.push({ label: '', type: 'text', key: `custom_${Date.now()}` })
}

const removeField = (index: number) => {
  customFields.value.splice(index, 1)
}

const saveConfig = () => {
  customFieldsData.value = [...customFields.value]
  localStorage.setItem('form_custom_fields', JSON.stringify(customFields.value))
  ElMessage.success(t('common.saveSuccess'))
  configVisible.value = false
}

const handleMarkRead = (row: any) => {
  row.isRead = true
  ElMessage.success(t('forms.markRead'))
}

const handleDelete = (index: number) => {
  ElMessageBox.confirm(
    t('settings.templates.minimal.name') === '极简纯文字' ? '确定要删除这条提交记录吗？' : 'Are you sure to delete this record?',
    t('common.warning'),
    { type: 'warning', confirmButtonText: t('common.confirm'), cancelButtonText: t('common.cancel') }
  ).then(() => {
    submissions.value.splice(index, 1)
    ElMessage.success(t('common.deleteSuccess'))
  })
}

const handleView = (row: any) => {
  activeRow.value = row
  detailVisible.value = true
  if (!row.isRead) row.isRead = true
}

const tableRowClassName = ({ row }: { row: any }) => {
  return !row.isRead ? 'unread-row' : ''
}
</script>

<style>
.unread-row {
  background-color: #f8fafc !important;
}
.unread-row td.el-table__cell {
  font-weight: 500;
}
:deep(.table-header-nowrap) .cell {
  white-space: nowrap !important;
  word-break: keep-all !important;
}
</style>
