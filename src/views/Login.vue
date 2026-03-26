<template>
  <div class="login-page">
    <div class="login-deco" aria-hidden="true" />
    <el-card class="login-card" shadow="hover">
      <div class="login-title">基于微信小程序的失物招领系统</div>
      <el-form class="login-form" label-width="72px" @submit.prevent="onSubmit">
        <el-form-item label="账号">
          <el-input v-model="account" placeholder="请输入管理员账号" clearable>
            <template #prefix>
              <el-icon><User /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="password" type="password" placeholder="请输入密码" show-password clearable>
            <template #prefix>
              <el-icon><Lock /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label-width="0">
          <el-button class="login-btn-primary" type="primary" native-type="submit">登录</el-button>
        </el-form-item>
      </el-form>
      <p class="login-tip">默认管理员账号由后端初始化：admin / Admin12345</p>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { User, Lock } from '@element-plus/icons-vue'
import http from '../api/http'
import { ElMessage } from 'element-plus'

const router = useRouter()
const account = ref('admin')
const password = ref('Admin12345')

async function onSubmit() {
  try {
    const data = await http.post('/admin/auth/login', {
      account: account.value,
      password: password.value
    })
    localStorage.setItem('adminToken', data.token)
    ElMessage.success('登录成功')
    router.push('/items/lost')
  } catch (e) {
    ElMessage.error(String(e))
  }
}
</script>
