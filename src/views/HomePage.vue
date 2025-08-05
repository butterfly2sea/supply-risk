<!--
 * @Author: 老范
 * @Date: 2023-05-10 09:41:34
 * @LastEditors: liukun
 * @LastEditTime: 2024-03-06 16:14:22
 * @Description: 请填写简介
-->
<script setup lang="ts">
import {ref, defineAsyncComponent, onMounted} from 'vue';
import {ElMessage} from 'element-plus';
const chart = defineAsyncComponent(() => import('@/components/chart/allChart.vue'));
import {riskType} from '@/types/index';
import {getRemindListApi, getRiskTrendApi, getRiskBoardApi} from '@/api/home';
import riskDetailPanel from '@/components/riskDetailPanel.vue';
type boardInfoType = {
  [key: string]: number | string;
  supplierCount: number;
  modelCount: number;
  productCount: number;
  riskListResolveCount: number;
  riskListResolvePercent: number;
};
onMounted(() => {
  getList();
  getRiskTrend();
  getRiskBoard();
});
const tableData = ref<riskType[]>([]);
const listQuery = ref({
  pageIndex: 1,
  pageSize: 10,
});
const total = ref(0);
const riskDetail = ref<riskType>({});
const boardInfo = ref<boardInfoType>({
  supplierCount: 0,
  modelCount: 0,
  productCount: 0,
  riskListResolveCount: 0,
  riskListResolvePercent: 0,
});
const dialogVisible = ref(false);
const warningLevelLabel = ['高', '中', '低'];
// 风险事件总数
const riskEventBoard = ref([
  {label: '风险事件总数', value: 0, bg: 'risk_event_bg', key: 'riskEventCount', spliceStr: ''},
  {label: '月环比', value: 0, bg: 'relative_radio_bg', key: 'riskEventMoM', spliceStr: '%'},
  {label: '月同比', value: 0, bg: 'the_same_bg', key: 'riskEventYoY', spliceStr: '%'},
]);
// 风险清单总数
const riskInventoryBoard = ref([
  {label: '风险清单总数', value: 0, bg: 'risk_event_bg', key: 'riskListCount', spliceStr: ''},
  {label: '月环比', value: 0, bg: 'relative_radio_bg', key: 'riskListMoM', spliceStr: '%'},
  {label: '月同比', value: 0, bg: 'the_same_bg', key: 'riskListYoY', spliceStr: '%'},
]);
const lineChartOptions = ref({
  xAxis: {
    type: 'category',
    data: new Array(10).fill(0).map((item, index) => (index + 1) * 10),
    axisLine: {
      lineStyle: {
        color: '#182834', // 设置 x 轴线的颜色
      },
    },

    axisLabel: {
      color: '#fff', // 设置 x 轴字体颜色
      fontSize: '16',
    },
  },
  yAxis: {
    type: 'value',
    axisLabel: {
      color: '#fff', // 设置 y 轴字体颜色
      fontSize: '16',
    },
  },
  tooltip: {
    trigger: 'axis',
    textStyle: {
      fontSize: '16', // 设置 Tooltip 字体大小
    },
  },
  legend: {
    textStyle: {
      color: '#fff',
      fontSize: '18',
    },
    inactiveColor: 'gray',
  },
  series: [
    {
      name: '风险录入总数',
      key: 'createCount',
      type: 'line',
      data: [],
      itemStyle: {
        color: 'rgb(227, 133, 136)',
      },
      lineStyle: {
        width: 4,
        color: 'rgb(227, 133, 136)', // 设置折线的颜色
        shadowColor: 'rgba(227, 133, 136, 0.5)', // 设置阴影颜色
        shadowBlur: 10, // 设置阴影模糊度
        shadowOffsetX: 5, // 设置阴影水平偏移
        shadowOffsetY: 5, // 设置阴影垂直偏移
      },
      symbol: 'none', // 设置隐藏数据点
      showSymbol: false, // 设置隐藏数据点
    },
    {
      name: '已解决数量',
      key: 'resolveCount',
      type: 'line',
      data: [],
      itemStyle: {
        color: 'rgb(12, 100, 91)',
      },
      lineStyle: {
        width: 4,
        color: 'rgb(12, 100, 91)', // 设置折线的颜色
        shadowColor: 'rgb(12, 100, 91, 0.5)', // 设置阴影颜色
        shadowBlur: 10, // 设置阴影模糊度
        shadowOffsetX: 5, // 设置阴影水平偏移
        shadowOffsetY: 5, // 设置阴影垂直偏移
      },
      symbol: 'none', // 设置隐藏数据点
      showSymbol: false, // 设置隐藏数据点
    },
    {
      name: '应解决数量',
      key: 'planResolveCount',
      type: 'line',
      data: [],
      itemStyle: {
        color: 'rgb(81, 188, 239)',
      },
      lineStyle: {
        width: 4,
        color: 'rgb(81, 188, 239)', // 设置折线的颜色
        shadowColor: 'rgb(81, 188, 239, 0.5)', // 设置阴影颜色
        shadowBlur: 10, // 设置阴影模糊度
        shadowOffsetX: 5, // 设置阴影水平偏移
        shadowOffsetY: 5, // 设置阴影垂直偏移
      },
      symbol: 'none', // 设置隐藏数据点
      showSymbol: false, // 设置隐藏数据点
    },
    {
      name: '解决占比',
      key: 'percent',
      type: 'line',
      data: [],
      itemStyle: {
        color: 'rgb(55, 250, 252)',
      },
      lineStyle: {
        width: 4,
        color: 'rgb(55, 250, 252)', // 设置折线的颜色
        shadowColor: 'rgb(55, 250, 252, 0.5)', // 设置阴影颜色
        shadowBlur: 10, // 设置阴影模糊度
        shadowOffsetX: 5, // 设置阴影水平偏移
        shadowOffsetY: 5, // 设置阴影垂直偏移
      },
      symbol: 'none', // 设置隐藏数据点
      showSymbol: false, // 设置隐藏数据点
    },
    {
      name: '过期数量',
      key: 'exceedCount',
      type: 'line',
      data: [],
      itemStyle: {
        color: 'rgb(241, 196, 69)',
      },
      lineStyle: {
        width: 4,
        color: 'rgb(241, 196, 69)', // 设置折线的颜色
        shadowColor: 'rgb(241, 196, 69, 0.5)', // 设置阴影颜色
        shadowBlur: 10, // 设置阴影模糊度
        shadowOffsetX: 5, // 设置阴影水平偏移
        shadowOffsetY: 5, // 设置阴影垂直偏移
      },
      symbol: 'none', // 设置隐藏数据点
      showSymbol: false, // 设置隐藏数据点
    },
  ],
});

// 获取列表
const getList = async () => {
  const res = await getRemindListApi(listQuery.value);
  res.data.list.forEach((item: riskType) => {
    item.warningTimeList = item.warningTime?.split(',');
    item.warnLevel = item.warningTimeList!.findIndex(i => i === item.riskRemindTime!.toString());
  });
  res.data.list.sort((a: riskType, b: riskType) => a.warnLevel! - b.warnLevel!);
  res.data.list.forEach((item: riskType) => {
    item.warnLevelLabel = warningLevelLabel[item.warnLevel!];
  });
  tableData.value = res.data.list || [];
  total.value = res.data.count;
  return;
};
// 刷新
const refresh = async () => {
  await getList();
  ElMessage.success('刷新成功');
};
const operateList = [{id: 1, label: '刷新', icon: 'reset_icon', event: refresh}];
// 获取清单
const getRiskDetail = async (row: riskType) => {
  riskDetail.value = row;
  dialogVisible.value = true;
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
// 获取趋势数据
const getRiskTrend = async () => {
  const res = await getRiskTrendApi();
  lineChartOptions.value.xAxis.data = Object.keys(res.data).map(i => Number(i));
  for (const [, value] of Object.entries(res.data)) {
    lineChartOptions.value.series.forEach(item => item.data.push(value[item.key]));
  }
};
// 获取指标看板数据
const getRiskBoard = async () => {
  const res = await getRiskBoardApi();
  Object.keys(boardInfo.value).forEach(i => {
    boardInfo.value[i] = res.data[i] || 0;
  });
  riskEventBoard.value.forEach(i => {
    i.value = res.data[i.key] || 0;
  });
  riskInventoryBoard.value.forEach(i => {
    i.value = res.data[i.key] || 0;
  });
};
</script>
<template>
  <div class="mainBox col_f">
    <div class="header dis-flex">
      <div class="zh-card mar_r_20 risk-remind-box">
        <div class="zh-card-header dis-flex flex-x-center p-r">
          <p>风险提醒</p>
          <ul class="pad_r_20 dis-flex btn-list f-8 p-a">
            <li v-for="item in operateList" :key="item.id" class="mar_r_10 pointer dis-flex align-items" @click="item.event">
              <img :src="`/images/${item.icon}.png`" alt="" class="mar_r_5" />
              <span>{{ item.label }}</span>
            </li>
          </ul>
        </div>
        <div class="zh-card-body">
          <el-table :data="tableData" height="28vh">
            <el-table-column prop="id" label="编号" min-width="80" align="center" />
            <el-table-column prop="affectedModel" label="风险涉及型号" min-width="150" align="center" show-overflow-tooltip />
            <el-table-column prop="group" label="填报单位" min-width="150" align="center" show-overflow-tooltip />
            <el-table-column prop="riskLeadingResolution" label="解决牵头单位" min-width="150" align="center" />
            <el-table-column prop="riskLevel" label="风险等级" min-width="100" align="center" />
            <el-table-column prop="riskRemindTime" label="距离过期时间（天）" min-width="150" align="center" show-overflow-tooltip />
            <el-table-column prop="warnLevelLabel" label="预警等级" min-width="100" align="center" show-overflow-tooltip />
            <el-table-column label="操作" min-width="130" align="center" show-overflow-tooltip>
              <template #default="{row}">
                <span class="pointer dis-flex align-items" @click="getRiskDetail(row)">
                  <img src="/images/table_operation_view.png" alt="" class="mar_r_10 operation-view-icon" />
                  查看详情
                </span>
              </template>
            </el-table-column>
          </el-table>
          <div class="pagination dis-flex flex-x-center mar_t_5">
            <el-pagination :current-page="listQuery.pageIndex" :page-sizes="[10, 20, 50, 100]" small :page-size="listQuery.pageSize" layout="total, prev,pager, next, sizes" :total="total" @size-change="handleSizeChange" @current-change="handleCurrentChange"></el-pagination>
          </div>
        </div>
      </div>
      <div class="zh-card indicator-board-box">
        <div class="zh-card-header dis-flex flex-x-center">
          <p>指标看板</p>
        </div>
        <div class="zh-card-body dis-flex flex-x-between align-items">
          <div class="left">
            <div class="dis-flex align-items">
              <img src="/images/home/supplier_icon.png" alt="" class="mar_r_15" />
              <div>
                <div class="col_3b7083 f-10 font_w_600">供应商总数</div>
                <div class="f-11 mar_t_5">{{ boardInfo.supplierCount }}</div>
              </div>
            </div>
            <div class="dis-flex align-items left-center">
              <img src="/images/home/model_number_icon.png" alt="" class="mar_r_15" />
              <div>
                <div class="col_2e615c f-10 font_w_600">型号总数</div>
                <div class="f-11 mar_t_5">{{ boardInfo.modelCount }}</div>
              </div>
            </div>
            <div class="dis-flex align-items">
              <img src="/images/home/product_icon.png" alt="" class="mar_r_15" />
              <div>
                <div class="col_776938 f-10 font_w_600">产品总数</div>
                <div class="f-11 mar_t_5">{{ boardInfo.productCount }}</div>
              </div>
            </div>
          </div>
          <div class="center dis-flex">
            <div class="mar_r_30">
              <div v-for="(item, index) in riskEventBoard" :key="index" :style="{background: `url(/images/home/${item.bg}.png)`, margin: index === 1 ? `3.125vh  0` : ``}" class="dis-flex flex-dir-column align-items center-item">
                <p class="f-12 mar_b_5">{{ item.value + item.spliceStr }}</p>
                <p class="col_3b7083 font_w_600 f-9">{{ item.label }}</p>
              </div>
            </div>
            <div>
              <div v-for="(item, index) in riskInventoryBoard" :key="index" :style="{background: `url(/images/home/${item.bg}.png)`, margin: index === 1 ? `3.125vh 0` : ``}" class="dis-flex flex-dir-column align-items center-item">
                <p class="f-12 mar_b_5">{{ item.value + item.spliceStr }}</p>
                <p class="col_3b7083 font_w_600 f-9">{{ item.label }}</p>
              </div>
            </div>
            <div></div>
          </div>
          <div class="right dis-flex flex-dir-column align-items">
            <div class="top text_align_c pad_b_10 dis-flex flex-dir-column">
              <p class="value f-11 font_w_600">{{ boardInfo.riskListResolveCount }}</p>
              <img src="/images/home/risk_inventory_line.png" alt="" class="mar_v_5" />
              <p class="font_w_600 f-9 col_79c8de mar_h_10">风险清单解决</p>
            </div>
            <div class="bottom text_align_c mar_t_20">
              <p class="value f-11 font_w_600">{{ boardInfo.riskListResolvePercent }}%</p>
              <p class="lable mar_t_10 col_79c8de font_w_600 f-9">解决占比</p>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="zh-card mar_t_20">
      <div class="zh-card-header dis-flex flex-x-center">
        <p>风险趋势</p>
      </div>
      <div class="zh-card-body">
        <chart width="100%" height="36.45vh" :options="lineChartOptions"></chart>
      </div>
    </div>
    <riskDetailPanel :data="riskDetail"></riskDetailPanel>
  </div>
</template>
<style lang="less" scoped>
.mainBox {
  padding: 2.2vh 1.125vw;

  .risk-remind-box,
  .indicator-board-box {
    height: 40vh;

    .zh-card-body {
      height: calc(100% - 5.9vh);
      padding-bottom: 0;
    }
  }

  .risk-remind-box {
    width: 60%;
  }

  .indicator-board-box {
    width: 40%;

    .zh-card-body {
      padding: 0 4.5vh;
    }

    .left {
      .left-center {
        margin: 4vh 0;
      }
    }

    .center {
      .center-item {
        width: 6.5vw;
        padding: 1vh 0 0.5vh;
      }
    }

    .right {
      .top {
        background: url('/images/home/risk_inventory_solve_bg.png') no-repeat 0 0 / 100% 100%;

        .value {
          padding: 4.7916vh 0 0;
        }
      }

      .bottom {
        .value {
          width: 5.729vw;
          padding: 4.16vh 0;
          background: url('/images/home/solve_proportion_bg.png') no-repeat 0 0 / 100% 100%;
        }
      }
    }
  }
}
</style>
