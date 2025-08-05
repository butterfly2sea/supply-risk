<!--
 * @Author: liukun
 * @Date: 2023-12-15 10:15:55
 * @LastEditors: liukun
 * @LastEditTime: 2024-01-31 13:10:49
 * @FilePath: \zh-supply-risk-assess\src\components\riskEvent\riskEvaluate\indexPage.vue
-->
<script setup lang="ts">
import {defineAsyncComponent} from 'vue';
const recognitionRiskEvent = defineAsyncComponent(() => import('@/components/riskEvent/riskEvaluate/recognitionRiskEvent.vue'));
const evaluateResult = defineAsyncComponent(() => import('@/components/riskEvent/riskEvaluate/evaluateResult.vue'));
const riskDetail = defineAsyncComponent(() => import('@/components/riskEvent/riskEvaluate/riskDetail.vue'));
</script>
<template>
  <div class="mainBox pad_r_10 height_100 overflow_auto">
    <recognitionRiskEvent></recognitionRiskEvent>
    <evaluateResult></evaluateResult>
    <riskDetail></riskDetail>
  </div>
</template>
