<template>
  <div>
    <el-breadcrumb class="page-breadcrumb" separator="/">
      <el-breadcrumb-item :to="{ path: '/items/lost' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>{{ pageTitle }}</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-toolbar">
      <el-form :inline="true" @submit.prevent="search">
        <el-form-item :label="nameLabel">
          <el-input v-model="keyword" clearable placeholder="请输入物品名称" style="width: 220px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="statusFilter" clearable placeholder="全部" style="width: 160px">
            <el-option label="全部" value="" />
            <el-option label="待审核" :value="0" />
            <el-option label="发布中" :value="1" />
            <el-option label="已认领/已找回" :value="2" />
            <el-option label="已下架/过期" :value="3" />
            <el-option label="审核驳回" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="search">查询</el-button>
          <el-button :icon="Refresh" @click="reset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="page-card">
      <el-table :data="list" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="title" label="物品名称" min-width="120" show-overflow-tooltip />
        <el-table-column prop="categoryName" label="分类" width="110" />
        <el-table-column label="图片" width="88">
          <template #default="{ row }">
            <el-image
              v-if="row.thumbUrl"
              :src="row.thumbUrl"
              fit="cover"
              style="width: 56px; height: 56px; border-radius: 4px"
              :preview-src-list="row.thumbUrl ? [row.thumbUrl] : []"
            />
            <span v-else class="thumb-ph">—</span>
          </template>
        </el-table-column>
        <el-table-column :label="locLabel" prop="location" min-width="140" show-overflow-tooltip />
        <el-table-column :label="timeLabel" min-width="170">
          <template #default="{ row }">
            {{ formatDt(row.happenedAt) }}
          </template>
        </el-table-column>
        <el-table-column prop="contactName" label="联系人" width="100" />
        <el-table-column prop="contactPhone" label="联系方式" width="120" />
        <el-table-column label="状态" width="110">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)" size="small">{{ statusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="openDetail(row.id)">详情</el-button>
            <el-button type="danger" link @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div style="margin-top: 16px; display: flex; justify-content: flex-end">
        <el-pagination
          v-model:current-page="page"
          :page-size="pageSize"
          layout="total, prev, pager, next"
          :total="total"
          @current-change="load"
        />
      </div>
    </div>

    <el-dialog v-model="vis" title="物品详情" width="640px" destroy-on-close>
      <template v-if="detail">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="物品名称">{{ detail.item?.title }}</el-descriptions-item>
          <el-descriptions-item label="分类">{{ detail.categoryName || '—' }}</el-descriptions-item>
          <el-descriptions-item :label="timeLabel">{{ formatDt(detail.item?.happenedAt) }}</el-descriptions-item>
          <el-descriptions-item :label="locLabel">{{ detail.item?.location }}</el-descriptions-item>
          <el-descriptions-item label="描述">{{ detail.item?.description }}</el-descriptions-item>
          <el-descriptions-item label="联系人">{{ detail.item?.contactName }}</el-descriptions-item>
          <el-descriptions-item label="联系方式">{{ detail.item?.contactPhone }}</el-descriptions-item>
          <el-descriptions-item label="状态">{{ statusText(detail.item?.status) }}</el-descriptions-item>
        </el-descriptions>
        <div v-if="detail.images?.length" style="margin-top: 12px">
          <div style="margin-bottom: 8px; color: #606266">图片</div>
          <el-space wrap>
            <el-image
              v-for="(im, idx) in detail.images"
              :key="idx"
              :src="im.imageUrl || im"
              style="width: 96px; height: 96px"
              fit="cover"
            />
          </el-space>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Search, Refresh } from '@element-plus/icons-vue'
import http from '../api/http'
import { ElMessage, ElMessageBox } from 'element-plus'

const route = useRoute()
const itemType = computed(() => Number(route.meta.itemType ?? 0))
const pageTitle = computed(() => route.meta.title || '物品')
const nameLabel = computed(() => '物品名称')
const locLabel = computed(() => (itemType.value === 0 ? '丢失地点' : '拾得地点'))
const timeLabel = computed(() => (itemType.value === 0 ? '丢失时间' : '拾得时间'))

const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = 10
const loading = ref(false)
const keyword = ref('')
const statusFilter = ref('')
const vis = ref(false)
const detail = ref(null)

function formatDt(v) {
  if (!v) return '—'
  if (typeof v === 'string') return v.replace('T', ' ').slice(0, 19)
  return String(v)
}

function statusText(s) {
  const m = { 0: '待审核', 1: '发布中', 2: '已认领', 3: '已下架', 4: '已驳回' }
  return m[s] ?? '—'
}

function statusTagType(s) {
  if (s === 1) return 'success'
  if (s === 2) return 'info'
  if (s === 0) return 'warning'
  if (s === 4) return 'danger'
  return ''
}

async function load() {
  loading.value = true
  try {
    const data = await http.get('/admin/items/browse', {
      params: {
        type: itemType.value,
        keyword: keyword.value || undefined,
        status: statusFilter.value === '' || statusFilter.value === undefined ? undefined : statusFilter.value,
        page: page.value - 1,
        size: pageSize
      }
    })
    list.value = data.content || []
    total.value = data.totalElements || 0
  } finally {
    loading.value = false
  }
}

function search() {
  page.value = 1
  load()
}

function reset() {
  keyword.value = ''
  statusFilter.value = ''
  page.value = 1
  load()
}

async function openDetail(id) {
  detail.value = await http.get('/admin/items/detail/' + id)
  vis.value = true
}

async function remove(row) {
  try {
    await ElMessageBox.confirm('确定删除该条记录？（逻辑删除）', '提示', { type: 'warning' })
    await http.delete('/admin/items/' + row.id)
    ElMessage.success('已删除')
    load()
  } catch (e) {
    if (e !== 'cancel') ElMessage.error(String(e))
  }
}

onMounted(load)
watch(
  () => route.path,
  () => {
    reset()
  }
)
</script>

<style scoped>
.thumb-ph {
  color: #c0c4cc;
}
</style>
