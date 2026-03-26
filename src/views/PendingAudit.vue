<template>
  <div>
    <el-breadcrumb class="page-breadcrumb" separator="/">
      <el-breadcrumb-item :to="{ path: '/items/lost' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>待审核</el-breadcrumb-item>
    </el-breadcrumb>
    <div class="page-card">
      <el-table :data="list" v-loading="loading" stripe>
        <el-table-column prop="title" label="物品名称" min-width="140" />
        <el-table-column prop="type" label="类型" width="90" :formatter="(_, r) => (r.type === 0 ? '寻物' : '招领')" />
        <el-table-column prop="createdAt" label="提交时间" min-width="170">
          <template #default="{ row }">
            {{ formatDt(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="open(row.id)">详情</el-button>
            <el-button type="success" link @click="approve(row.id)">通过</el-button>
            <el-button type="danger" link @click="reject(row.id)">驳回</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div style="margin-top: 16px; display: flex; justify-content: flex-end">
        <el-pagination
          v-model:current-page="page"
          :page-size="20"
          layout="total, prev, pager, next"
          :total="total"
          @current-change="load"
        />
      </div>
    </div>
    <el-dialog v-model="vis" title="物品详情" width="640px">
      <pre v-if="detail" class="detail-pre">{{ JSON.stringify(detail, null, 2) }}</pre>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import http from '../api/http'
import { ElMessage, ElMessageBox } from 'element-plus'

const list = ref([])
const total = ref(0)
const page = ref(1)
const loading = ref(false)
const vis = ref(false)
const detail = ref(null)

function formatDt(v) {
  if (!v) return '—'
  if (typeof v === 'string') return v.replace('T', ' ').slice(0, 19)
  return String(v)
}

async function load() {
  loading.value = true
  try {
    const data = await http.get('/admin/items/pending', {
      params: { page: page.value - 1, size: 20 }
    })
    list.value = data.content || []
    total.value = data.totalElements || 0
  } finally {
    loading.value = false
  }
}

async function open(id) {
  detail.value = await http.get('/admin/items/detail/' + id)
  vis.value = true
}

async function approve(id) {
  await http.post('/admin/items/' + id + '/approve')
  ElMessage.success('已通过')
  load()
}

async function reject(id) {
  const { value } = await ElMessageBox.prompt('驳回原因', '驳回', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /.+/,
    inputErrorMessage: '必填'
  })
  await http.post('/admin/items/' + id + '/reject', { reason: value })
  ElMessage.success('已驳回')
  load()
}

onMounted(load)
</script>

<style scoped>
.detail-pre {
  white-space: pre-wrap;
  word-break: break-all;
  font-size: 12px;
  max-height: 420px;
  overflow: auto;
}
</style>
