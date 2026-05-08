import { defineStore } from 'pinia'

export const useUserStore = defineStore('user', {
    state: () => ({
        userInfo: JSON.parse(localStorage.getItem('userInfo') || 'null'),
        token: localStorage.getItem('token') || '',
        loginTime: Number(localStorage.getItem('loginTime')) || 0,
    }),
    actions: {
        setUserInfo(info: any) {
            this.userInfo = info
            localStorage.setItem('userInfo', JSON.stringify(info))
        },
        setToken(token: string) {
            this.token = token
            const now = Date.now()
            this.loginTime = now
            localStorage.setItem('token', token)
            localStorage.setItem('loginTime', now.toString())
        },
        logout() {
            this.userInfo = null
            this.token = ''
            this.loginTime = 0
            localStorage.removeItem('userInfo')
            localStorage.removeItem('token')
            localStorage.removeItem('loginTime')
        }
    }
})
