<!--
 * @Author: liukun
 * @Date: 2023-12-15 09:41:39
 * @LastEditors: liukun
 * @LastEditTime: 2024-02-04 10:52:56
 * @FilePath: \zh-supply-risk-assess\src\views\SystemPage.vue
-->
<script setup lang="ts">
import {ref, defineAsyncComponent} from 'vue';
import {mainStore} from '@/pinia/main';
import {tabListType} from '@/types/index';
const userManage = defineAsyncComponent(() => import('@/components/system/userManage.vue'));
const roleManage = defineAsyncComponent(() => import('@/components/system/roleManage.vue'));
const logManage = defineAsyncComponent(() => import('@/components/system/logManage.vue'));
const dataBaseManage = defineAsyncComponent(() => import('@/components/system/dataBaseManage.vue'));
const store = mainStore();
const defaultTab = [
  {id: 1, d_icon: 'd_recognition_icon', s_icon: 's_recognition_icon', label1: '用户', label2: '管理', d_bg: '', s_bg: 's_tab_top_bg'},
  {id: 2, d_icon: 'd_evaluate_icon', s_icon: 's_evaluate_icon', label1: '角色', label2: '管理', d_bg: '', s_bg: 's_tab_center_bg'},
  {id: 3, d_icon: 'd_earlyWarning_icon', s_icon: 's_earlyWarning_icon', label1: '日志', label2: '管理', d_bg: '', s_bg: 's_tab_center_bg'},
  {id: 4, d_icon: 'd_examine_icon', s_icon: 's_examine_icon', label1: '数据库', label2: '管理', d_bg: '', s_bg: 's_tab_bottom_bg'},
];
const currentRouter = store.userAuth.find(i => i.path === window.location.pathname);
const currentTab = ref(Number(currentRouter?.children[0]?.path) || 1);
const tabList: tabListType[] = defaultTab.filter(i => currentRouter?.children?.map(j => Number(j.path)).includes(i.id));
// 切换
const changeTab = (id: number) => {
  if (currentTab.value === id) return;
  currentTab.value = id;
};
</script>
<template>
  <div class="mainBox dis-flex">
    <div class="left mar_b_10">
      <div
        v-for="item in tabList"
        :key="item.id"
        class="item dis-flex align-items flex-dir-column flex-x-center font_w_600 pointer f-8"
        :style="{borderBottom: `1px solid ${item.id === 4 ? 'unset' : '#346f8c'}`, color: currentTab === item.id ? '#fff' : '#86bad0', background: currentTab === item.id ? `url(/images/riskInventory/${item.s_bg}.png) no-repeat 0 0 / 100% 100%` : 'unset', height: `${100 / tabList.length}%`}"
        @click="changeTab(item.id)"
      >
        <img :src="`/images/system/${currentTab === item.id ? item.s_icon : item.d_icon}.png`" alt="" class="mar_b_5" />
        <span>{{ item.label1 }}</span>
        <span>{{ item.label2 }}</span>
      </div>
    </div>
    <div class="right mar_l_10 mar_b_10">
      <userManage v-if="currentTab === 1"></userManage>
      <roleManage v-if="currentTab === 2"></roleManage>
      <logManage v-if="currentTab === 3"></logManage>
      <dataBaseManage v-if="currentTab === 4"></dataBaseManage>
    </div>
  </div>
</template>
<style lang="less" scoped>
.mainBox {
  .left {
    width: 3.125vw;
    background: url('/images/riskInventory/inventory/navigtion_bg.png') no-repeat 0 0 / 100% 100%;

    .item {
      img {
        transform: scale(0.7);
      }
    }
  }

  .right {
    width: calc(100vw - 3.125vw - 0.521vw);
  }
}
</style>
