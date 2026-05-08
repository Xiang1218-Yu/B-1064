<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h2 class="text-2xl font-bold text-gray-800">{{ t('columns.title') }}</h2>
      <el-button type="primary" :icon="'Plus'" @click="handleAddColumn">{{ t('columns.addColumn') }}</el-button>
    </div>

    <!-- Column List -->
    <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <el-table :data="columns" style="width: 100%" row-key="id" header-cell-class-name="table-header-nowrap">
        <el-table-column prop="name" :label="t('columns.name')" min-width="150" />
        <el-table-column prop="type" :label="t('columns.type')" width="200" align="center">
          <template #default="{ row }">
            <el-tag :type="row.type === 'single' ? 'info' : 'success'" effect="light">
              {{ t(`columns.types.${row.type}`) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="sort" :label="t('columns.sort')" width="200" align="center" />
        <el-table-column prop="status" :label="t('columns.status')" width="200" align="center">
          <template #default="{ row }">
            <el-switch v-model="row.status" size="small" />
          </template>
        </el-table-column>
        <el-table-column :label="t('common.action')" width="180" align="center">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEditColumn(row)">{{ t('common.edit') }}</el-button>
            <el-button link type="danger" @click="handleDeleteColumn(row)">{{ t('common.delete') }}</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- Add/Edit Dialog -->
    <el-dialog v-model="dialogVisible" :title="isEditing ? t('columns.editTitle') : t('columns.addTitle')" width="500px" class="!rounded-2xl">
      <el-form :model="form" label-position="top">
        <el-form-item :label="t('columns.name')" required>
          <el-input v-model="form.name" :placeholder="t('columns.namePlaceholder')" />
        </el-form-item>
        <el-form-item :label="t('columns.type')" required>
          <el-select v-model="form.type" class="w-full">
            <el-option :label="t('columns.types.single')" value="single" />
            <el-option :label="t('columns.types.list')" value="list" />
          </el-select>
        </el-form-item>
        <el-form-item :label="t('columns.sort')">
          <el-input-number v-model="form.sort" :min="0" :max="999" class="!w-full" />
        </el-form-item>
        <el-form-item :label="t('columns.status')">
          <el-switch v-model="form.status" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" @click="confirmAction">{{ t('common.confirm') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessage, ElMessageBox } from 'element-plus'

const { t } = useI18n()

interface Column {
  id: number;
  name: string;
  type: string;
  sort: number;
  status: boolean;
}

const columns = ref<Column[]>([
  { id: 1, name: '公司新闻', type: 'list', sort: 1, status: true },
  { id: 2, name: '关于我们', type: 'single', sort: 2, status: true },
  { id: 3, name: '产品展示', type: 'list', sort: 3, status: true },
])

const dialogVisible = ref(false)
const isEditing = ref(false)
const form = reactive({
  id: 0,
  name: '',
  type: 'list',
  sort: 0,
  status: true
})

const handleAddColumn = () => {
  isEditing.value = false
  form.id = 0
  form.name = ''
  form.type = 'list'
  form.sort = 0
  form.status = true
  dialogVisible.value = true
}

const handleEditColumn = (row: Column) => {
  isEditing.value = true
  form.id = row.id
  form.name = row.name
  form.type = row.type
  form.sort = row.sort
  form.status = row.status
  dialogVisible.value = true
}

const handleDeleteColumn = (row: Column) => {
  ElMessageBox.confirm(
    t('columns.deleteConfirm', { name: row.name }),
    t('common.warning'),
    {
      confirmButtonText: t('common.confirm'),
      cancelButtonText: t('common.cancel'),
      type: 'warning',
    }
  ).then(() => {
    columns.value = columns.value.filter(c => c.id !== row.id)
    ElMessage.success(t('common.deleteSuccess'))
  })
}

const confirmAction = () => {
  if (!form.name) return ElMessage.warning(t('columns.nameRequired'))

  if (isEditing.value) {
    const index = columns.value.findIndex(c => c.id === form.id)
    if (index !== -1) {
      columns.value[index] = { ...form, id: form.id }
      ElMessage.success(t('common.saveSuccess'))
    }
  } else {
    columns.value.push({
      id: Date.now(),
      name: form.name,
      type: form.type,
      sort: form.sort,
      status: form.status
    })
    ElMessage.success(t('common.addSuccess'))
  }
  dialogVisible.value = false
}
</script>

<style scoped>
:deep(.table-header-nowrap) .cell {
  white-space: nowrap !important;
  word-break: keep-all !important;
}
</style>
