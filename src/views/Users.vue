<template>
  <div>
    <el-breadcrumb class="page-breadcrumb" separator="/">
      <el-breadcrumb-item :to="{ path: '/items/lost' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>用户管理</el-breadcrumb-item>
    </el-breadcrumb>
    <div class="page-toolbar">
      <el-input v-model="kw" placeholder="昵称 / 手机号 / OpenID" clearable style="width: 280px" @keyup.enter="load" />
      <el-button type="primary" style="margin-left: 12px" @click="load">查询</el-button>
      <el-button type="primary" plain style="margin-left: 8px" @click="openCreate">添加用户</el-button>
    </div>
    <div class="page-card">
      <el-table :data="list" stripe>
        <el-table-column prop="id" label="ID" width="72" />
        <el-table-column prop="phone" label="手机号" width="120" />
        <el-table-column prop="nickname" label="昵称" min-width="100" />
        <el-table-column prop="openid" label="OpenID" min-width="120" show-overflow-tooltip />
        <el-table-column label="角色" width="90">
          <template #default="{ row }">
            <el-tag :type="row.role === 1 ? 'warning' : 'info'" size="small">{{ row.role === 1 ? '管理员' : '用户' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'danger' : 'success'" size="small">{{ row.status === 1 ? '封禁' : '正常' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="openEdit(row)">修改</el-button>
            <el-button v-if="row.status === 0" type="danger" link @click="ban(row.id)">封禁</el-button>
            <el-button v-else type="success" link @click="unban(row.id)">解封</el-button>
            <el-button type="danger" link @click="remove(row)">删除</el-button>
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

    <!-- 新增 -->
    <el-dialog v-model="createVis" title="添加用户" width="480px" destroy-on-close @closed="resetCreate">
      <el-form ref="createFormRef" :model="createForm" :rules="createRules" label-width="88px">
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="createForm.phone" maxlength="11" placeholder="11位手机号" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="createForm.password" type="password" show-password placeholder="8-20位" />
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="createForm.nickname" maxlength="32" />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="createForm.role" style="width: 100%">
            <el-option :value="0" label="用户" />
            <el-option :value="1" label="管理员" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="createForm.status" style="width: 100%">
            <el-option :value="0" label="正常" />
            <el-option :value="1" label="封禁" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createVis = false">取消</el-button>
        <el-button type="primary" @click="submitCreate">确定</el-button>
      </template>
    </el-dialog>

    <!-- 编辑 -->
    <el-dialog v-model="editVis" title="修改用户" width="480px" destroy-on-close @closed="resetEdit">
      <el-form ref="editFormRef" :model="editForm" :rules="editRules" label-width="100px">
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="editForm.phone" maxlength="11" />
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="editForm.nickname" maxlength="32" />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="editForm.role" style="width: 100%">
            <el-option :value="0" label="用户" />
            <el-option :value="1" label="管理员" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="editForm.status" style="width: 100%">
            <el-option :value="0" label="正常" />
            <el-option :value="1" label="封禁" />
          </el-select>
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="editForm.newPassword" type="password" show-password placeholder="不修改请留空" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editVis = false">取消</el-button>
        <el-button type="primary" @click="submitEdit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import http from '../api/http'
import { ElMessage, ElMessageBox } from 'element-plus'

const list = ref([])
const total = ref(0)
const page = ref(1)
const kw = ref('')

const createVis = ref(false)
const createFormRef = ref(null)
const createForm = reactive({
  phone: '',
  password: '',
  nickname: '',
  role: 0,
  status: 0
})
const createRules = {
  phone: [{ required: true, message: '请输入手机号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }]
}

const editVis = ref(false)
const editFormRef = ref(null)
const editId = ref(null)
const editForm = reactive({
  phone: '',
  nickname: '',
  role: 0,
  status: 0,
  newPassword: ''
})
const editRules = {
  phone: [{ required: true, message: '请输入手机号', trigger: 'blur' }],
  nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }]
}

async function load() {
  const data = await http.get('/admin/users', { params: { keyword: kw.value, page: page.value - 1, size: 20 } })
  list.value = data.content || []
  total.value = data.totalElements || 0
}

function openCreate() {
  resetCreate()
  createVis.value = true
}

function resetCreate() {
  createForm.phone = ''
  createForm.password = ''
  createForm.nickname = ''
  createForm.role = 0
  createForm.status = 0
}

async function submitCreate() {
  await createFormRef.value?.validate().catch(() => Promise.reject())
  await http.post('/admin/users', { ...createForm })
  ElMessage.success('添加成功')
  createVis.value = false
  load()
}

function openEdit(row) {
  editId.value = row.id
  editForm.phone = row.phone || ''
  editForm.nickname = row.nickname || ''
  editForm.role = row.role === 1 ? 1 : 0
  editForm.status = row.status === 1 ? 1 : 0
  editForm.newPassword = ''
  editVis.value = true
}

function resetEdit() {
  editId.value = null
}

async function submitEdit() {
  await editFormRef.value?.validate().catch(() => Promise.reject())
  const body = {
    phone: editForm.phone,
    nickname: editForm.nickname,
    role: editForm.role,
    status: editForm.status
  }
  if (editForm.newPassword && editForm.newPassword.trim()) {
    body.newPassword = editForm.newPassword
  }
  await http.put('/admin/users/' + editId.value, body)
  ElMessage.success('保存成功')
  editVis.value = false
  load()
}

async function remove(row) {
  try {
    await ElMessageBox.confirm('确定删除该用户？（逻辑删除，不可恢复登录）', '提示', { type: 'warning' })
    await http.delete('/admin/users/' + row.id)
    ElMessage.success('已删除')
    load()
  } catch (e) {
    if (e !== 'cancel') ElMessage.error(String(e))
  }
}

async function ban(id) {
  await http.post('/admin/users/' + id + '/ban')
  ElMessage.success('已封禁')
  load()
}

async function unban(id) {
  await http.post('/admin/users/' + id + '/unban')
  ElMessage.success('已解封')
  load()
}

onMounted(load)
</script>
