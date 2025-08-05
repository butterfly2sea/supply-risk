<!--
 * @Author       : laofan
 * @Date         : 2023-02-24 09:53:51
 * @LastEditors: liukun
 * @LastEditTime: 2024-01-26 13:33:04
 * @Description  : 请填写简介
-->
<script setup lang="ts">
import Header from '@/views/HeaderPage.vue';
import {mainStore} from '@/pinia/main';
const store = mainStore();
</script>

<template>
  <div class="contentBox height_100">
    <Header v-if="store.loginStatus" />
    <router-view v-slot="{Component}" :style="{height: `calc(100vh - ${store.loginStatus ? '7.54' : '0'}vh)`}">
      <transition name="move" mode="out-in">
        <keep-alive>
          <component :is="Component" />
        </keep-alive>
      </transition>
    </router-view>
    <!-- <router-view :style="{height: `calc(100vh - ${store.loginStatus ? '7.54' : '0'}vh)`}"></router-view> -->
  </div>
</template>
<style lang="less" scoped>
.contentBox {
  letter-spacing: 0.5px;
  background: url('/images/home/contentBox_bg.png') no-repeat 0 0 / 100% 100%;
}
</style>
