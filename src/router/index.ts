/*
 * @Author       : 老范
 * @Date         : 2022-08-09 09:30:45
 * @LastEditors: liukun
 * @LastEditTime: 2024-02-22 13:10:47
 * @Description  : 请填写简介
 */
import {createRouter, createWebHistory} from 'vue-router';
import {mainStore} from '@/pinia/main';
import {ElMessage} from 'element-plus';
const routes = [
  {
    path: '/',
    name: '',
    redirect: '/Home',
  },
  {
    path: '/Login',
    name: 'Login',
    component: () => import('@/views/LoginPage.vue'),
  },
  {
    path: '/Home',
    name: 'Home',
    component: () => import('@/views/HomePage.vue'),
  },
  {
    path: '/RiskEvent',
    name: 'RiskEvent',
    component: () => import('@/views/RiskEventPage.vue'),
  },
  {
    path: '/RiskInventory',
    name: 'RiskInventory',
    component: () => import('@/views/RiskInventoryPage.vue'),
  },
  {
    path: '/Comprehensive',
    name: 'Comprehensive',
    component: () => import('@/views/ComprehensivePage.vue'),
  },
  {
    path: '/System',
    name: 'System',
    component: () => import('@/views/SystemPage.vue'),
  },
  {
    path: '/testColorPicker',
    name: 'testColorPicker',
    component: () => import('@/views/testColorPicker.vue'),
  },
];
const invisibleMap = ['/Login']; // 白名单路由列表
const router = createRouter({
  history: createWebHistory(),
  routes,
});
router.beforeEach((to, from, next) => {
  const store = mainStore();
  store.currentRouter = to.path;
  // 进入白名单页面
  if (invisibleMap.includes(to.path)) {
    store.loginStatus = false;
    store.userAuth = [];
    next();
    return;
  }
  const token = window.sessionStorage.getItem('token');
  if (!token) return next({path: '/Login'});
  if (!store.userAuth.map(i => i.path).includes(to.path)) return ElMessage.error('无权访问该页面, 请联系管理员添加权限');
  next(() => (store.loginStatus = true));
});
export default router;
