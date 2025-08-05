<!--
 * @Author: liukun
 * @Date: 2024-01-10 10:07:57
 * @LastEditors: liukun
 * @LastEditTime: 2024-02-27 14:26:33
 * @FilePath: \zh-supply-risk-assess\src\components\comprehensive\riskEventAnalyse\modelAnalyse.vue
-->
<script setup lang="ts">
import {ref, defineAsyncComponent, watch} from 'vue';
import _ from 'lodash';
import {getInfluencedModelListApi} from '@/api/comprehensive/riskEventAnalyse';
import {getGradingDataApi} from '@/api/riskEvent/earlyWarning';
import {listQueryType as defaultListQueryType, eventWarningType} from '@/types/index';
const chart = defineAsyncComponent(() => import('@/components/chart/allChart.vue'));
type chartType = {
  [key: string]: any;
};
type listQueryType = {
  eventId: number;
} & defaultListQueryType;
type tableDataType = {
  [key: string]: number | string;
  id: number;
  name: string;
  riskIndex: number;
  productCount: number;
  supplierCount: number;
};
const defaultListQuery: listQueryType = {
  pageIndex: 1,
  pageSize: 10,
  eventId: 0,
};
const listQuery = ref<listQueryType>(_.cloneDeep(defaultListQuery)); // 查询信息
const tableData = ref<tableDataType[]>([]); // 待处理风险列表
const total = ref(0);
// 风险统计结果 统计项
const statisticalItem = [
  {id: 1, label: '型号对比', d_bg: 'd_tab_left_bg', s_bg: 's_tab_left_bg', key: 'name'},
  {id: 2, label: '领域对比', d_bg: 'd_tab_center_bg', s_bg: 's_tab_center_bg', key: 'domain'},
  {id: 3, label: '子领域对比', d_bg: 'd_tab_right_bg', s_bg: 's_tab_right_bg', key: 'subdomain'},
];
const currentTab = ref(statisticalItem[0]);
// 柱状图数据
const barData = ref<chartType>({
  riskIndex: {
    title: {
      text: '风险指数',
      left: 'center',
      textStyle: {
        color: '#fff',
        fontSize: '20px',
      },
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
      textStyle: {
        fontSize: '16', // 设置 Tooltip 字体大小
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
        data: [],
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
        min: 0, // 设置最小值
        max: 1, // 设置最大值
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
  productCount: {
    title: {
      text: '风险产品数量',
      left: 'center',
      textStyle: {
        color: '#fff',
        fontSize: '20px',
      },
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
      textStyle: {
        fontSize: '16', // 设置 Tooltip 字体大小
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
        data: [],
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
        name: '产品数量',
        type: 'bar',
        data: [],
        itemStyle: {
          color: '#51bcef',
        },
      },
    ],
  },
  supplierCount: {
    title: {
      text: '风险供应商数量',
      left: 'center',
      textStyle: {
        color: '#fff',
        fontSize: '20px',
      },
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
      textStyle: {
        fontSize: '16', // 设置 Tooltip 字体大小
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
        data: [],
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
        name: '供应商数量',
        type: 'bar',
        data: [],
        itemStyle: {
          color: '#51bcef',
        },
      },
    ],
  },
});
const props = defineProps({
  eventId: {
    type: Number,
    required: true,
  },
});
watch(
  () => props.eventId,
  async newV => {
    listQuery.value.eventId = newV;
    await getList();
    getChartData(currentTab.value.key);
  }
);
// 获取列表
const getList = async () => {
  const res = await getInfluencedModelListApi(listQuery.value);
  const warningRes = (await getGradingDataApi()).data?.list || [];
  const riskIndexWarns = warningRes.filter((item: eventWarningType) => item.categoryName === 'riskIndex');
  res.data.list.forEach((i: tableDataType) => {
    i.levelRiskIndex = '3';
    i.riskIndexColor = riskIndexWarns.length ? riskIndexWarns.find((item: eventWarningType) => item.level === Number(i.levelRiskIndex))?.color || '' : '';
  });
  tableData.value = res.data.list || [];
  total.value = res.data.count;
  return;
};
// 设置图表数据
const getChartData = async (type: string) => {
  for (const key in barData.value) {
    barData.value[key].xAxis[0].data = [];
    barData.value[key].series[0].data = [];
    tableData.value.forEach(i => {
      barData.value[key].xAxis[0].data.push(i[type]);
      barData.value[key].series[0].data.push(i[key]);
    });
  }
};
// 切换tab
const selectTab = (id: number) => {
  if (id === currentTab.value.id) return;
  // currentTab.value = statisticalItem.find(i => i.id === id)!;
  // getChartData(id);
};
const handleSizeChange = (val: number) => {
  listQuery.value.pageIndex = 1;
  listQuery.value.pageSize = val;
  getList();
};
const handleCurrentChange = (val: number) => {
  listQuery.value.pageIndex = val;
  getList();
};
</script>
<template>
  <div class="zh-card">
    <div class="zh-card-header dis-flex flex-x-center p-r">
      <p>风险影响型号分析</p>
    </div>
    <div class="zh-card-body">
      <el-table :data="tableData" max-height="50vh" highlight-current-row>
        <el-table-column prop="id" label="编号" min-width="50" align="center" />
        <el-table-column prop="name" label="影响型号" min-width="100" align="center" />
        <el-table-column prop="riskIndex" label="风险指数" min-width="100" align="center">
          <template #default="{row}">
            <div class="dis-flex flex-x-center">
              <p class="warning-bg" :style="{background: row.riskIndexColor}">{{ row.riskIndex }}</p>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="productCount" label="影响产品数量" min-width="100" align="center" />
        <el-table-column prop="supplierCount" label="影响供应商数量" min-width="100" align="center" />
      </el-table>
      <div class="pagination dis-flex flex-x-center mar_v_5">
        <el-pagination :current-page="listQuery.pageIndex" :page-sizes="[10, 20, 50, 100]" small :page-size="listQuery.pageSize" layout="total, prev,pager, next, sizes" :total="total" @size-change="handleSizeChange" @current-change="handleCurrentChange"></el-pagination>
      </div>
      <div class="chart-box">
        <!-- <ul class="pad_r_20 dis-flex tab-list f-8 text_align_c flex-x-end">
          <li v-for="item in statisticalItem" :key="item.id" :style="{background: `url(/images/comprehensive/inventoryAnalyse/${currentTab.id === item.id ? item.s_bg : item.d_bg}.png) no-repeat 0 0 / 100% 100%`}" class="pointer" @click="selectTab(item.id)">
            {{ item.label }}
          </li>
        </ul> -->
        <div class="dis-flex mar_t_20">
          <div v-for="(value, key) in barData" :key="key" class="chart mar_r_10 pad_t_10 flex-box">
            <chart height="30vh" :options="value" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<style lang="less" scoped>
.warning-bg {
  width: 4.167vw;
  height: 3.125vh;
  line-height: 3.125vh;
  color: #fff;
  border-radius: 0.521vw;
}

.chart-box {
  .tab-list {
    li {
      width: 5.729vw;
      height: 4.166vh;
      line-height: 4.166vh;
    }
  }

  .chart {
    background: url('/images/comprehensive/inventoryAnalyse/chart_bg.png') no-repeat 0 0 / 100% 100%;
  }
}
</style>
