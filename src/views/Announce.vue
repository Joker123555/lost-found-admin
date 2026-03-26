<template>
  <div>
    <el-breadcrumb class="page-breadcrumb" separator="/">
      <el-breadcrumb-item :to="{ path: '/items/lost' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>公告管理</el-breadcrumb-item>
    </el-breadcrumb>
    <div class="page-toolbar">
      <el-button type="primary" @click="open()">新建公告</el-button>
    </div>
    <div class="page-card">
    <el-table :data="list" stripe>
      <el-table-column prop="title" label="标题" />
      <el-table-column prop="createdAt" label="时间" />
      <el-table-column label="操作">
        <template #default="{ row }">
          <el-button link @click="open(row)">编辑</el-button>
          <el-button link type="danger" @click="del(row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    </div>
    <el-dialog v-model="vis" :title="form.id ? '编辑' : '新建'" width="600px">
      <el-input v-model="form.title" placeholder="标题" />
      <el-input v-model="form.content" type="textarea" :rows="8" placeholder="内容" style="margin-top: 12px" />
      <template #footer>
        <el-button @click="vis = false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import http from '../api/http'
import { ElMessage } from 'element-plus'

const list = ref([])
const vis = ref(false)
const form = reactive({ id: null, title: '', content: '' })

async function load() {
  const data = await http.get('/admin/announcements', { params: { page: 0, size: 50 } })
  list.value = data.content || []
}

function open(row) {
  if (row && row.id) {
    form.id = row.id
    form.title = row.title
    form.content = row.content
  } else {
    form.id = null
    form.title = ''
    form.content = ''
  }
  vis.value = true
}

async function save() {
  await http.post('/admin/announcements', { id: form.id, title: form.title, content: form.content })
  ElMessage.success('已保存')
  vis.value = false
  load()
}

async function del(id) {
  await http.delete('/admin/announcements/' + id)
  ElMessage.success('已删除')
  load()
}

onMounted(load)
</script>
