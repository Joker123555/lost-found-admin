import axios from 'axios'

const http = axios.create({
  baseURL: '',
  timeout: 10000
})

http.interceptors.request.use((config) => {
  const t = localStorage.getItem('adminToken')
  if (t) config.headers.Authorization = 'Bearer ' + t
  return config
})

http.interceptors.response.use(
  (res) => {
    const body = res.data
    if (body && body.code === 0) return body.data
    return Promise.reject(body?.message || '请求失败')
  },
  (err) => Promise.reject(err.response?.data?.message || err.message || '网络错误')
)

export default http
