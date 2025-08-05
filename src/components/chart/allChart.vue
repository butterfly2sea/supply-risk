<!--
 * @Author: liukun
 * @Date: 2023-12-14 16:39:00
 * @LastEditors: liukun
 * @LastEditTime: 2023-12-28 09:47:08
 * @FilePath: \zh-supply-risk-assess\src\components\chart\allChart.vue
-->
<script setup lang="ts">
import {ref, onMounted, watch, nextTick, shallowRef, onBeforeUnmount} from 'vue';
import * as echarts from 'echarts';
const chartBox = ref();
const props = defineProps({
  width: {
    required: false,
    type: String,
    default: '100%',
  },
  height: {
    required: true,
    type: String,
  },
  options: {
    required: true,
    type: Object,
  },
});
const chart = shallowRef();
watch(
  () => props.options,
  newValue => {
    if (chart.value) {
      chart.value.clear();
      chart.value.setOption(newValue);
    } else {
      nextTick(() => chart.value.setOption(newValue));
    }
  },
  {immediate: true, deep: true}
);
onMounted(() => {
  chart.value = echarts.init(chartBox.value);
  chart.value.setOption(props.options, true);
  window.addEventListener('resize', chartResize);
});
onBeforeUnmount(() => {
  window.addEventListener('resize', chartResize);
});
// 图表变化
const chartResize = () => {
  chart.value.resize();
};
</script>
<template>
  <div ref="chartBox" :style="{width: props.width, height: props.height}"></div>
</template>
