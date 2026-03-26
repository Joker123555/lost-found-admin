import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/Login.vue'
import Layout from '../views/Layout.vue'
import ItemBrowse from '../views/ItemBrowse.vue'
import PendingAudit from '../views/PendingAudit.vue'
import Complaints from '../views/Complaints.vue'
import Users from '../views/Users.vue'
import Announce from '../views/Announce.vue'
import Feedback from '../views/Feedback.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', component: Login },
    {
      path: '/',
      component: Layout,
      meta: { needAuth: true },
      children: [
        { path: '', redirect: '/items/lost' },
        {
          path: 'items/lost',
          component: ItemBrowse,
          meta: { title: '寻物启事', itemType: 0 }
        },
        {
          path: 'items/found',
          component: ItemBrowse,
          meta: { title: '失物招领', itemType: 1 }
        },
        { path: 'complaints', component: Complaints },
        { path: 'announce', component: Announce },
        { path: 'users', component: Users },
        { path: 'audit', component: PendingAudit },
        { path: 'feedback', component: Feedback }
      ]
    }
  ]
})

router.beforeEach((to, from, next) => {
  if (to.meta.needAuth && !localStorage.getItem('adminToken')) {
    next('/login')
  } else {
    next()
  }
})

export default router
