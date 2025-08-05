<!--
 * @Author: liukun
 * @Date: 2023-12-13 11:40:37
 * @LastEditors: liukun
 * @LastEditTime: 2024-02-04 11:50:25
 * @FilePath: \zh-supply-risk-assess\src\views\HeaderPage.vue
-->
<script setup lang="ts">
import {onMounted} from 'vue';
import router from '@/router/index';
import {ElMessageBox, ElNotification} from 'element-plus';
import {mainStore} from '@/pinia/main';
const store = mainStore();
type navigationListType = {
  id: number;
  label: string;
  d_icon: string;
  s_icon: string;
  routerPath: string;
};
onMounted(() => {
  store.currentRouter = navigationList.find(i => i.routerPath === window.location.pathname)?.routerPath || '';
});
const navigationList: navigationListType[] = [
  {
    id: 1,
    label: '首页',
    d_icon: 'd_home_icon',
    s_icon: 's_home_icon',
    routerPath: '/Home',
  },
  {
    id: 2,
    label: '风险事件评估',
    d_icon: 'd_risk_event_assess_icon',
    s_icon: 's_risk_event_assess_icon',
    routerPath: '/RiskEvent',
  },
  {
    id: 3,
    label: '风险清单管理',
    d_icon: 'd_risk_inventory_icon',
    s_icon: 's_risk_inventory_icon',
    routerPath: '/RiskInventory',
  },
  {
    id: 4,
    label: '综合展示',
    d_icon: 'd_comprehensive_icon',
    s_icon: 's_comprehensive_icon',
    routerPath: '/Comprehensive',
  },
  {
    id: 5,
    label: '系统管理',
    d_icon: 'd_system_icon',
    s_icon: 's_system_icon',
    routerPath: '/System',
  },
];
const handleNavigation = (item: navigationListType) => {
  if (store.currentRouter === item.routerPath) return;
  store.currentRouter = item.routerPath;
  router.push(item.routerPath);
};
// 退出登陆
const logOut = () => {
  ElMessageBox.confirm('确定要退出登录吗?', 'Warning', {
    confirmButtonText: '确 定',
    cancelButtonText: '取 消',
    type: 'warning',
  }).then(() => {
    window.location.replace(`${window.location.origin}/`);
    window.sessionStorage.clear();
    ElNotification({
      title: '成功',
      message: '登录已退出',
      type: 'success',
      duration: 1500,
    });
  });
};
</script>
<template>
  <div class="box p-r">
    <div class="navigation-box p-a dis-flex align-items col_f">
      <div v-for="item in navigationList.filter(i => store.userAuth.map(i => i.path).includes(i.routerPath))" :key="item.id" class="item mar_r_15 pointer dis-flex align-items flex-x-center" :class="store.currentRouter === item.routerPath ? 'active-item' : ''" @click="handleNavigation(item)">
        <img :src="`/images/home/${store.currentRouter === item.routerPath ? item.s_icon : item.d_icon}.png`" alt="" class="mar_r_5" />
        <span>{{ item.label }}</span>
      </div>
      <img src="/images/login/logOut_icon.png" alt="" class="mar_l_10 pointer" @click="logOut" />
    </div>
  </div>
</template>
<style lang="less" scoped>
.box {
  height: 8vh;
  background: url('/images/home/header_bg.png') no-repeat 0 0 / 100% 100%;

  .navigation-box {
    top: 0;
    right: 0.521vw;
    height: 85%;

    .item {
      width: 9.375vw;
      height: 5.209vh;
      font-size: 20px;
      font-weight: 600;
      line-height: 5.2083vh;
      background: url('/images/home/d_navigation_bg.png') no-repeat 0 0 / 100% 100%;

      span {
        font-size: 1.042vw;
        font-style: italic;
      }
    }

    .active-item {
      background: url('/images/home/s_navigation_bg.png') no-repeat 0 0 / 100% 100%;
    }
  }
}
</style>
