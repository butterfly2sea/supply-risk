<script setup lang="ts">
import {ref, defineAsyncComponent} from 'vue';
import bus from '@/utils/bus';
const chart = defineAsyncComponent(() => import('@/components/chart/allChart.vue'));
// 'sumCount', 'resolvedCount', 'unresolvedCount', 'riskIndex'
type chartType = {
  [key: string]: any;
};
type lineSeriesType = {
  name: string;
  data: number[];
  type: string;
};
type tabFilterTableDataType = {
  [key: string]: string | number | undefined;
  resolvedCount: number;
  riskIndex: number;
  sumCount: number;
  unresolvedCount: number;
  affectedModel?: string;
  riskLeadingResolution?: string;
  group?: string;
};
bus.on('getBarData', (data: any) => {
  const {key, currentKey, list} = data;
  const barxAxis = list.map((i: tabFilterTableDataType) => i[currentKey]) as string[];
  barData.value[key].xAxis[0].data = barxAxis;
  barData.value[key].series[0].data = list.map((i: tabFilterTableDataType) => i[key]) as number[];
});
bus.on('getLineData', (data: any) => {
  const {key, list, nameList} = data;
  const linexAxis = Object.keys(list).map(i => i);
  lineData.value[key].xAxis.data = linexAxis;
  lineData.value[key].series = nameList.map((name: string) => {
    return {name, type: 'line', data: []};
  });
  // 填充缺失的型号/单位
  for (const yearKey in list) {
    if (Object.keys(list[yearKey]).length !== nameList.length) {
      const names = nameList.filter((i: string) => !Object.keys(list[yearKey]).includes(i));
      names.forEach((i: string) => (list[yearKey][i] = defaultLineData));
    }
  }
  // 填充之后给折线图赋值
  for (const yearKey in list) {
    lineData.value[key].series.forEach((i: lineSeriesType) => {
      i.data.push(list[yearKey][i.name][key]);
    });
  }
});
const defaultLineData = {
  sumCount: 0,
  resolvedCount: 0,
  unresolvedCount: 0,
  riskIndex: 0,
};
// 柱状图数据
const barData = ref<chartType>({
  sumCount: {
    title: {
      text: '风险总数',
      left: 'center',
      textStyle: {
        color: '#fff',
        fontSize: '20',
      },
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
      textStyle: {
        fontSize: '16',
      },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: [
      {
        type: 'category',
        data: [''],
        axisLabel: {
          color: '#fff',
          fontSize: '16',
        },
        axisTick: {
          alignWithLabel: true,
        },
      },
    ],
    yAxis: [
      {
        type: 'value',
        axisLabel: {
          color: '#fff', // 设置 y 轴字体颜色
          fontSize: '16',
        },
      },
    ],
    series: [
      {
        name: '风险总数',
        type: 'bar',
        data: [],
        itemStyle: {
          color: '#51bcef',
        },
      },
    ],
  },
  resolvedCount: {
    title: {
      text: '风险已解决数量',
      left: 'center',
      textStyle: {
        color: '#fff',
        fontSize: '20',
      },
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
      textStyle: {
        fontSize: '16',
      },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: [
      {
        type: 'category',
        data: [''],
        axisLabel: {
          color: '#fff',
          fontSize: '16',
        },
        axisTick: {
          alignWithLabel: true,
        },
      },
    ],
    yAxis: [
      {
        type: 'value',
        axisLabel: {
          color: '#fff', // 设置 y 轴字体颜色
          fontSize: '16',
        },
      },
    ],
    series: [
      {
        name: '风险已解决数量',
        type: 'bar',
        data: [],
        itemStyle: {
          color: '#0c645b',
        },
      },
    ],
  },
  unresolvedCount: {
    title: {
      text: '风险待解决数量',
      left: 'center',
      textStyle: {
        color: '#fff',
        fontSize: '20',
      },
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
      textStyle: {
        fontSize: '16',
      },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: [
      {
        type: 'category',
        data: [''],
        axisLabel: {
          color: '#fff',
          fontSize: '16',
        },
        axisTick: {
          alignWithLabel: true,
        },
      },
    ],
    yAxis: [
      {
        type: 'value',
        axisLabel: {
          color: '#fff', // 设置 y 轴字体颜色
          fontSize: '16',
        },
      },
    ],
    series: [
      {
        name: '风险待解决数量',
        type: 'bar',
        data: [],
        itemStyle: {
          color: '#e38588',
        },
      },
    ],
  },
  riskIndex: {
    title: {
      text: '风险指数',
      left: 'center',
      textStyle: {
        color: '#fff',
        fontSize: '20',
      },
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
      textStyle: {
        fontSize: '16',
      },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: [
      {
        type: 'category',
        data: [''],
        axisLabel: {
          color: '#fff',
          fontSize: '16',
        },
        axisTick: {
          alignWithLabel: true,
        },
      },
    ],
    yAxis: [
      {
        type: 'value',
        axisLabel: {
          color: '#fff', // 设置 y 轴字体颜色
          fontSize: '16',
        },
      },
    ],
    series: [
      {
        name: '风险指数',
        type: 'bar',
        data: [],
        itemStyle: {
          color: '#51bcef',
        },
      },
    ],
  },
});
const lineData = ref<chartType>({
  sumCount: {
    title: {
      text: '风险总数',
      left: 'center',
      textStyle: {
        color: '#fff',
        fontSize: '20',
      },
    },
    tooltip: {
      trigger: 'axis',
      textStyle: {
        fontSize: '16',
      },
    },

    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: [''],
      axisLabel: {
        color: '#fff',
        fontSize: '16',
      },
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        color: '#fff',
        fontSize: '16',
      },
    },
    series: [],
  },
  resolvedCount: {
    title: {
      text: '风险已解决数量',
      left: 'center',
      textStyle: {
        color: '#fff',
        fontSize: '20',
      },
    },
    tooltip: {
      trigger: 'axis',
      textStyle: {
        fontSize: '16',
      },
    },

    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: [''],
      axisLabel: {
        color: '#fff',
        fontSize: '16',
      },
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        color: '#fff',
        fontSize: '16',
      },
    },
    series: [],
  },
  unresolvedCount: {
    title: {
      text: '风险待解决数量',
      left: 'center',
      textStyle: {
        color: '#fff',
        fontSize: '20',
      },
    },
    tooltip: {
      trigger: 'axis',
      textStyle: {
        fontSize: '16',
      },
    },

    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: [''],
      axisLabel: {
        color: '#fff',
        fontSize: '16',
      },
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        color: '#fff',
        fontSize: '16',
      },
    },
    series: [],
  },
  riskIndex: {
    title: {
      text: '风险指数',
      left: 'center',
      textStyle: {
        color: '#fff',
        fontSize: '20',
      },
    },
    tooltip: {
      trigger: 'axis',
      textStyle: {
        fontSize: '16',
      },
    },

    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: [''],
      axisLabel: {
        color: '#fff',
        fontSize: '16',
      },
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        color: '#fff',
        fontSize: '16',
      },
    },
    series: [],
  },
});
</script>
<template>
  <div class="dis-flex border-box width_100 flex-x-around mar_t_5 mar_b_20">
    <div v-for="(value, key) in barData" :key="key" class="chart mar_r_10 pad_t_10">
      <chart height="25vh" :options="value" />
    </div>
  </div>
  <div class="dis-flex border-box width_100 flex-x-around mar_b_20">
    <div v-for="(value, key) in lineData" :key="key" class="chart mar_r_10 pad_t_10">
      <chart height="25vh" :options="value" />
    </div>
  </div>
</template>
<style lang="less" scoped>
.warning-text {
  color: red;
}

.chart {
  width: 25%;
  background: url('/images/comprehensive/inventoryAnalyse/chart_bg.png') no-repeat 0 0 / 100% 100%;
}
</style>
