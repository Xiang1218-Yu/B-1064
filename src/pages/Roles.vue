<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h2 class="text-2xl font-bold text-gray-800">{{ t('roles.manageUsers') }}</h2>
      <el-button type="primary" :icon="'Plus'" @click="handleAddUser">{{ t('roles.addUser') }}</el-button>
    </div>

    <!-- Layout: Roles and Users -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Role Settings -->
      <div class="lg:col-span-1 space-y-6">
        <div class="lg:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
          <h3 class="font-bold text-gray-800">{{ t('common.roles') }}</h3>
          <div class="space-y-2">
            <div 
              v-for="role in roles" 
              :key="role.name"
              @click="selectRole(role)"
              :class="selectedRole.name === role.name ? 'border-primary bg-primary/5' : 'border-gray-100 hover:bg-gray-50'"
              class="p-4 rounded-xl border-2 cursor-pointer transition-all group"
            >
              <div class="flex items-center justify-between">
                <span class="font-bold text-gray-700">{{ role.name === 'super' ? t('roles.superAdmin') : t('roles.admin') }}</span>
                <el-tag v-if="role.isSystem" size="small" effect="plain">{{ t('common.systemBuiltIn') }}</el-tag>
              </div>
              <p class="text-xs text-slate-500 mt-1">{{ role.name === 'super' ? t('roles.superDesc') : t('roles.adminDesc') }}</p>
            </div>
          </div>
        </div>

        <!-- Permission Editor -->
        <div v-if="selectedRole" class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-slide-in">
          <h3 class="font-bold text-gray-800 mb-4">{{ t('roles.permissionDetails') }}: {{ selectedRole.label }}</h3>
          <div class="space-y-4">
            <div v-for="perm in permissions" :key="perm.key" class="flex items-center justify-between">
            <span class="text-sm text-gray-600 font-medium">{{ t(`roles.permLabels.${perm.key}`) }}</span>
            <el-checkbox 
                v-model="selectedRole.perms[perm.key]" 
                :disabled="selectedRole.isSystem" 
              />
            </div>
          </div>
          <div v-if="!selectedRole.isSystem" class="mt-6">
            <el-button type="primary" class="w-full" @click="savePermissions">{{ t('common.saveScheme') }}</el-button>
          </div>
        </div>
      </div>

      <!-- User List -->
      <div class="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h3 class="font-bold text-gray-800 mb-6 flex items-center">
          <el-icon class="mr-2 text-primary font-bold"><Avatar /></el-icon> {{ t('roles.userList') }}
        </h3>
        <el-table :data="users" style="width: 100%" header-cell-class-name="table-header-nowrap">
          <el-table-column prop="username" :label="t('roles.username')" min-width="120" />
          <el-table-column :label="t('roles.assignRole')" min-width="140" align="center">
            <template #default="{ row }">
              <el-tag size="small" effect="light">
                {{ row.roleKey === 'super' ? t('roles.superAdmin') : t('roles.admin') }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createdAt" :label="t('roles.createdAt')" width="180" align="center" />
          <el-table-column :label="t('roles.status')" width="120" align="center">
            <template #default="{ row }">
              <el-switch v-model="row.status" size="small" />
            </template>
          </el-table-column>
          <el-table-column :label="t('common.action')" width="150" fixed="right" align="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="handleEditUser(row)">{{ t('common.edit') }}</el-button>
              <el-button link type="danger" @click="handleDeleteUser(row)">{{ t('common.delete') }}</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- User Add Dialog -->
    <el-dialog v-model="userDialogVisible" :title="isEditingUser ? t('roles.editUserTitle') : t('roles.addUserTitle')" width="90%" class="!rounded-2xl !max-w-[400px]">
      <el-form :model="userForm" label-position="top">
        <el-form-item :label="t('roles.username')" required>
          <el-input v-model="userForm.username" :placeholder="t('roles.username')" />
        </el-form-item>
        <el-form-item :label="isEditingUser ? t('common.edit') + ' ' + t('roles.password') : t('roles.password')" :required="!isEditingUser">
          <el-input v-model="userForm.password" type="password" show-password />
        </el-form-item>
        <el-form-item :label="t('roles.assignRole')" required>
          <el-select v-model="userForm.role" class="w-full">
            <el-option 
              v-for="r in roles" 
              :key="r.name" 
              :label="r.name === 'super' ? t('roles.superAdmin') : t('roles.admin')" 
              :value="r.name" 
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="userDialogVisible = false">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" @click="confirmUserAction">{{ t('common.confirm') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessage, ElMessageBox } from 'element-plus'

const { t } = useI18n()

interface RolePermissions {
  dashboard: boolean;
  cms: boolean;
  forms: boolean;
  settings: boolean;
  [key: string]: boolean;
}

interface Role {
  name: string;
  label: string;
  desc: string;
  isSystem: boolean;
  perms: RolePermissions;
}

const roles = ref<Role[]>([
  { 
    name: 'super', 
    label: 'superAdmin', 
    desc: 'superDesc', 
    isSystem: true,
    perms: { dashboard: true, cms: true, forms: true, settings: true }
  },
  { 
    name: 'admin', 
    label: 'admin', 
    desc: 'adminDesc', 
    isSystem: false,
    perms: { dashboard: true, cms: true, forms: true, settings: false }
  },
])

const permissions: { key: keyof RolePermissions }[] = [
  { key: 'dashboard' },
  { key: 'cms' },
  { key: 'forms' },
  { key: 'settings' },
]

const users = ref([
  { id: 1, username: 'admin', roleKey: 'super', createdAt: '2024-01-01', status: 'active' },
  { id: 2, username: 'editor01', roleKey: 'admin', createdAt: '2024-02-01', status: 'active' },
])

const selectedRole = ref<Role>(roles.value[0])
const userDialogVisible = ref(false)
const userForm = reactive({ username: '', password: '', role: 'admin' })
const isEditingUser = ref(false)
const editingUserId = ref<number | null>(null)

const selectRole = (role: Role) => {
  selectedRole.value = role
}

const savePermissions = () => {
  ElMessage.success('角色权限配置已更新并同步至服务器')
}

const handleAddUser = () => {
  isEditingUser.value = false
  editingUserId.value = null
  userForm.username = ''
  userForm.password = ''
  userForm.role = 'admin'
  userDialogVisible.value = true
}

const handleEditUser = (row: any) => {
  isEditingUser.value = true
  editingUserId.value = row.id
  userForm.username = row.username
  userForm.password = '' // 编辑时不显示原密码
  userForm.role = roles.value.find(r => r.label === row.roleLabel)?.name || 'admin'
  userDialogVisible.value = true
}

const confirmUserAction = () => {
  if (!userForm.username) return ElMessage.warning(t('roles.username') + ' required')
  if (!isEditingUser.value && !userForm.password) return ElMessage.warning(t('roles.password') + ' required')


  if (isEditingUser.value && editingUserId.value) {
    const index = users.value.findIndex(u => u.id === editingUserId.value)
    if (index !== -1) {
      users.value[index] = {
        ...users.value[index],
        username: userForm.username,
        roleKey: userForm.role
      }
      ElMessage.success(t('common.saveSuccess'))
      userDialogVisible.value = false
    }
  } else {
    users.value.push({
      id: Date.now(),
      username: userForm.username,
      roleKey: userForm.role,
      createdAt: new Date().toISOString().split('T')[0],
      status: 'active'
    })
    ElMessage.success(t('common.addSuccess'))
    userDialogVisible.value = false
  }
}

const handleDeleteUser = (row: any) => {
  ElMessageBox.confirm(`确定移除用户 ${row.username} 吗？`, '提示', {
    confirmButtonText: t('common.confirm'),
    cancelButtonText: t('common.cancel'),
    type: 'warning'
  }).then(() => {
    users.value = users.value.filter(u => u.id !== row.id)
    ElMessage.success('已移除')
  })
}
</script>

<style scoped>
.animate-slide-in {
  animation: slideIn 0.3s ease-out;
}
@keyframes slideIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
:deep(.table-header-nowrap) .cell {
  white-space: nowrap !important;
  word-break: keep-all !important;
}
</style>
