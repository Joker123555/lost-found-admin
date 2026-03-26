<template>
  <el-container class="admin-layout" direction="vertical">
    <el-header class="admin-top-header">
      <div class="admin-brand">基于微信小程序的失物招领系统</div>
      <div style="display: flex; align-items: center; gap: 12px">
        <el-avatar :size="36" style="background: var(--el-color-primary)">管</el-avatar>
        <el-button type="primary" link @click="logout">退出</el-button>
      </div>
    </el-header>
    <el-container style="height: calc(100vh - 56px)">
      <el-aside width="220px" class="admin-aside">
        <el-menu :default-active="activeMenu" router>
          <el-menu-item index="/items/lost">
            <span>寻物启事</span>
          </el-menu-item>
          <el-menu-item index="/items/found">
            <span>失物招领</span>
          </el-menu-item>
          <el-menu-item index="/complaints">
            <span>投诉举报管理</span>
          </el-menu-item>
          <el-menu-item index="/announce">
            <span>公告管理</span>
          </el-menu-item>
          <el-menu-item index="/users">
            <span>用户管理</span>
          </el-menu-item>
          <el-menu-item index="/audit">
            <span>待审核</span>
          </el-menu-item>
          <el-menu-item index="/feedback">
            <span>意见反馈</span>
          </el-menu-item>
        </el-menu>
      </el-aside>
      <el-main class="admin-main-inner">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const activeMenu = computed(() => route.path)

function logout() {
  localStorage.removeItem('adminToken')
  router.push('/login')
}
</script>
