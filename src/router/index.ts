import { createRouter, createWebHistory } from 'vue-router'
import { ElMessage } from 'element-plus'

const routes = [
    {
        path: '/login',
        name: 'Login',
        component: () => import('@/pages/Login.vue'),
        meta: { title: '登录' }
    },
    {
        path: '/',
        component: () => import('@/layouts/MainLayout.vue'),
        children: [
            {
                path: '',
                name: 'Dashboard',
                component: () => import('@/pages/Dashboard.vue'),
                meta: { title: '首页', icon: 'HomeFilled' }
            },
            {
                path: 'cms',
                name: 'CMS',
                component: () => import('@/pages/CMS.vue'),
                meta: { title: '内容发布', icon: 'Document' }
            },
            {
                path: 'forms',
                name: 'Forms',
                component: () => import('@/pages/Forms.vue'),
                meta: { title: '表单收集', icon: 'List' }
            },
            {
                path: 'roles',
                name: 'Roles',
                component: () => import('@/pages/Roles.vue'),
                meta: { title: '角色设置', icon: 'UserFilled' }
            },
            {
                path: 'columns',
                name: 'Columns',
                component: () => import('@/pages/Columns.vue'),
                meta: { title: '栏目设置', icon: 'Menu' }
            },
            {
                path: 'settings',
                name: 'Settings',
                component: () => import('@/pages/Settings.vue'),
                meta: { title: '邮件通知', icon: 'Setting' }
            }
        ]
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

const SESSION_TIMEOUT = 2 * 60 * 60 * 1000 // 2 小时过期

router.beforeEach((to, _from, next) => {
    const token = localStorage.getItem('token')
    const loginTime = Number(localStorage.getItem('loginTime')) || 0
    const now = Date.now()

    // 检查是否过期
    const isExpired = token && (now - loginTime > SESSION_TIMEOUT)

    if (isExpired) {
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
        localStorage.removeItem('loginTime')
        // Assuming ElMessage is imported or globally available
        // If not, you might need to add: import { ElMessage } from 'element-plus'
        ElMessage.warning('登录已过期，请重新登录')
        return next({ name: 'Login' })
    }

    if (to.name === 'Login') {
        if (token) {
            next({ name: 'Dashboard' })
        } else {
            next()
        }
    } else {
        if (!token) {
            next({ name: 'Login' })
        } else {
            next()
        }
    }
})

export default router
