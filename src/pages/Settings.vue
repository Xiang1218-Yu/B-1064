<template>
  <div class="space-y-6">
    <div class="flex items-center space-x-2 text-gray-800">
      <h2 class="text-2xl font-bold">{{ t('settings.title') }}</h2>
      <span class="text-slate-400">/</span>
      <span class="text-slate-500 text-lg">{{ t('settings.subtitle') }}</span>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Email SMTP Config -->
      <div class="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 space-y-6">
        <h3 class="text-lg font-bold text-gray-800 flex items-center">
          <el-icon class="mr-2 text-primary font-bold"><Message /></el-icon> {{ t('settings.emailConfig') }}
        </h3>
        <el-form :model="mailConfig" label-position="top">
          <div class="grid grid-cols-2 gap-4">
            <el-form-item :label="t('settings.smtpHost')">
              <el-input v-model="mailConfig.host" placeholder="smtp.example.com" />
            </el-form-item>
            <el-form-item :label="t('settings.smtpPort')">
              <el-input v-model="mailConfig.port" placeholder="465 / 587" />
            </el-form-item>
          </div>
          <el-form-item :label="t('settings.emailUser')">
            <el-input v-model="mailConfig.user" placeholder="admin@example.com" />
          </el-form-item>
          <el-form-item :label="t('settings.emailPass')">
            <el-input v-model="mailConfig.pass" type="password" show-password />
          </el-form-item>
          <div class="p-4 bg-orange-50 border border-orange-100 rounded-xl">
            <div class="flex items-start space-x-2">
              <el-icon class="text-orange-500 mt-1"><Warning /></el-icon>
              <p class="text-xs text-orange-700 leading-relaxed">
                {{ t('settings.smtpTip') }}
              </p>
            </div>
          </div>
          <div class="flex space-x-3 pt-4">
            <el-button type="primary" class="!px-8" @click="saveMail">{{ t('settings.save') }}</el-button>
            <el-button type="primary" plain @click="testMail">{{ t('settings.test') }}</el-button>
          </div>
        </el-form>
      </div>

      <!-- Mail Template Picker -->
      <div class="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 space-y-6">
        <h3 class="text-lg font-bold text-gray-800 flex items-center">
          <el-icon class="mr-2 text-primary font-bold"><Document /></el-icon> {{ t('settings.tplTitle') }}
        </h3>
        <div class="space-y-4">
          <div 
            v-for="tpl in templates" 
            :key="tpl.id" 
            @click="activeTpl = tpl.id"
            :class="activeTpl === tpl.id ? 'ring-2 ring-primary bg-primary/5' : 'bg-gray-50'"
            class="p-4 rounded-xl cursor-pointer transition-all border border-transparent"
          >
            <div class="flex items-center justify-between">
              <span class="font-bold text-gray-700">{{ t(`settings.templates.${tpl.key}.name`) }}</span>
              <el-tag v-if="activeTpl === tpl.id" size="small" effect="dark">{{ t('settings.current') }}</el-tag>
            </div>
            <p class="text-xs text-slate-500 mt-2 line-clamp-2">{{ t(`settings.templates.${tpl.key}.preview`) }}</p>
          </div>
        </div>

        <!-- Template Preview -->
        <div class="p-6 bg-slate-900 rounded-2xl text-white text-xs font-mono shadow-inner overflow-hidden">
          <div class="flex items-center space-x-2 mb-4">
            <div class="w-3 h-3 rounded-full bg-red-500"></div>
            <div class="w-3 h-3 rounded-full bg-yellow-500"></div>
            <div class="w-3 h-3 rounded-full bg-green-500"></div>
            <span class="text-slate-500 ml-2">Preview: template.html</span>
          </div>
          <div v-for="(line, idx) in previewLines" :key="idx" :class="line.startsWith(' ') ? 'pl-4' : ''">
            <span :class="line.includes('<div') || line.includes('</div') ? 'text-primary' : ''">{{ line }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessage } from 'element-plus'

const { t } = useI18n()

const mailConfig = reactive(JSON.parse(localStorage.getItem('mail_config') || JSON.stringify({
  host: 'smtp.qiye.aliyun.com',
  port: '465',
  user: 'notification@company.com',
  pass: '********'
})))

const activeTpl = ref(Number(localStorage.getItem('mail_active_tpl')) || 1)

const templates = [
  { id: 1, key: 'biz' },
  { id: 2, key: 'minimal' },
]

const previewLines = computed(() => [
  '<div class="container">',
  `  <h1>${t('settings.previewTitle', { name: '{{ customer_name }}' })}</h1>`,
  `  <p>${t('settings.previewContact', { phone: '{{ phone }}' })}</p>`,
  `  <p>${t('settings.previewMsg', { message: '{{ message }}' })}</p>`,
  '</div>'
])

const saveMail = () => {
  localStorage.setItem('mail_config', JSON.stringify(mailConfig))
  localStorage.setItem('mail_active_tpl', activeTpl.value.toString())
  ElMessage.success(t('settings.saveSuccess'))
}

const testMail = () => {
  ElMessage.success(t('settings.testSuccess'))
}
</script>
