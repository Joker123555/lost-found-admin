<template>
  <div>
    <el-breadcrumb class="page-breadcrumb" separator="/">
      <el-breadcrumb-item :to="{ path: '/items/lost' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>意见反馈</el-breadcrumb-item>
    </el-breadcrumb>
    <div class="page-card">
    <el-table :data="list" stripe>
      <el-table-column prop="content" label="内容" show-overflow-tooltip />
      <el-table-column prop="contact" label="联系方式" width="140" />
      <el-table-column prop="status" label="状态" :formatter="(_, r) => (r.status === 1 ? '已处理' : '待处理')" width="100" />
      <el-table-column label="操作" width="120">
        <template #default="{ row }">
          <el-button v-if="row.status === 0" size="small" @click="done(row.id)">标记已处理</el-button>
        </template>
      </el-table-column>
    </el-table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import http from '../api/http'
import { ElMessage } from 'element-plus'

const list = ref([])

async function load() {
  const data = await http.get('/admin/feedback', { params: { page: 0, size: 50 } })
  list.value = data.content || []
}

async function done(id) {
  await http.post('/admin/feedback/' + id + '/done')
  ElMessage.success('已处理')
  load()
}

onMounted(load)
</script>
