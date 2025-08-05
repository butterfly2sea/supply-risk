<!--
 * @Author: liukun
 * @Date: 2024-01-10 10:07:57
 * @LastEditors: liukun
 * @LastEditTime: 2024-02-27 11:42:01
 * @FilePath: \zh-supply-risk-assess\src\components\riskEvent\riskEvaluate\riskDetail.vue
-->
<script setup lang="ts">
import {ref} from 'vue';
import _ from 'lodash';
import {getRiskDetailApi} from '@/api/riskEvent/riskEvaluate';
import {getGradingDataApi} from '@/api/riskEvent/earlyWarning';
import {useG6} from '@/utils/useG6';
import {listQueryType, eventWarningType, riskEventType, riksProductType} from '@/types/index';
import bus from '@/utils/bus';
bus.on('productRiskDetail', data => {
  productInfo.value.id = (data as {id: number}).id;
  productInfo.value.product = (data as {product: string}).product;
  listQuery.value.pageIndex = 1;
  tableData.value = [];
  treeData.value = [];
  if (!productInfo.value.id || !productInfo.value.product) return;
  switch (currentTab.value) {
    case 1:
      getTree();
      break;
    case 2:
      getList();
      break;

    default:
      break;
  }
});
bus.on('getEventId', data => {
  productInfo.value.eventId = (data as {eventId: number}).eventId;
  tableData.value = [];
  treeData.value = [];
  if (Graph.value) Graph.value.clear();
  listQuery.value = _.cloneDeep(defaultListQuery);
});
const defaultListQuery: listQueryType = {
  // pageIndex: 1,
  // pageSize: 10,
};
const productInfo = ref({
  id: 0,
  product: '',
  eventId: 0,
});
const g6Ref = ref();
const Graph = ref();
const listQuery = ref<listQueryType>(_.cloneDeep(defaultListQuery)); // 查询信息
const tableData = ref<riksProductType[]>([]);
const treeData = ref<riksProductType[]>([]);
const currentTab = ref(1);
const tabList = [
  {id: 1, label: '风险传递树', d_bg: 'd_tab_left_bg', s_bg: 's_tab_left_bg'},
  {id: 2, label: '风险列表', d_bg: 'd_tab_right_bg', s_bg: 's_tab_right_bg'},
];
const selectTab = (id: number) => {
  if (id === currentTab.value) return;
  currentTab.value = id;
  if (!productInfo.value.id || !productInfo.value.product) return;
  switch (currentTab.value) {
    case 1:
      if (treeData.value.length) return;
      getTree();
      break;
    case 2:
      if (tableData.value.length) return;
      getList();
      break;

    default:
      break;
  }
};
// 获取列表
const getList = async () => {
  const {product, eventId} = productInfo.value;
  const res = await getRiskDetailApi({parentProduct: product, eventId, type: 2});
  res.data = res.data || [];
  const warningRes = (await getGradingDataApi()).data?.list || [];
  const riskIndexWarns = warningRes.filter((item: eventWarningType) => item.categoryName === 'riskIndex');
  res.data.forEach((i: riksProductType) => {
    i.riskIndexColor = riskIndexWarns.length ? riskIndexWarns.find((item: eventWarningType) => item.level === Number(i.levelRiskIndex))?.color || '' : '';
  });
  tableData.value = res.data;
};
// 获取树
const getTree = async () => {
  if (!Graph.value) Graph.value = useG6(g6Ref.value);
  const {product, eventId} = productInfo.value;
  const res = await getRiskDetailApi({parentProduct: product, eventId, type: 1});
  treeData.value = res.data || [];
  const warningRes = (await getGradingDataApi())?.data?.list || [];
  const warningData = warningRes.filter((item: eventWarningType) => item.categoryName === 'riskIndex');
  Graph.value.clear();
  if (treeData.value.length) Graph.value.renderTree(treeData.value[0], warningData);
};
</script>
<template>
  <div class="zh-card">
    <div class="zh-card-header dis-flex flex-x-center p-r">
      <p>{{ productInfo.product ? `型号${productInfo.product}的` : '' }}风险明细</p>
      <ul class="pad_r_20 dis-flex tab-list f-8 p-a text_align_c">
        <li v-for="item in tabList" :key="item.id" :style="{background: `url(/images/comprehensive/inventoryAnalyse/${currentTab === item.id ? item.s_bg : item.d_bg}.png) no-repeat 0 0 / 100% 100%`}" class="pointer" @click="selectTab(item.id)">
          {{ item.label }}
        </li>
      </ul>
    </div>
    <div class="zh-card-body">
      <div v-show="currentTab === 1" id="container" ref="g6Ref"></div>
      <div v-show="currentTab === 2" class="pad_b_20">
        <el-table :data="tableData" height="78vh" highlight-current-row row-key="id" default-expand-all>
          <el-table-column prop="product" label="影响产品" min-width="100" align="center" />
          <el-table-column prop="capacity" label="影响产能" min-width="100" align="center" />
          <el-table-column prop="riskIndex" label="风险指数" min-width="100" align="center">
            <template #default="{row}">
              <div class="dis-flex flex-x-center">
                <p class="warning-bg" :style="{background: row.riskIndexColor}">
                  {{ row.riskIndex }}
                </p>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="supplier" label="供应商名称" min-width="100" align="center" />
          <el-table-column prop="area" label="供应商国家（地区）" min-width="100" align="center" />
          <el-table-column prop="supplierNature" label="供应商企业性质" min-width="100" align="center" />
        </el-table>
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

#container {
  width: 100%;
  height: 80vh;
}

.tab-list {
  top: 27%;
  right: 0;

  li {
    width: 5.208vw;
    height: 3.7037vh;
    // padding: 0 10px;
    line-height: 3.7037vh;
  }
}

:deep(.g6-component-tooltip) {
  padding: 20px;
  background-color: #041d2a;
  border-color: #4aa0c7;

  .g6-tooltip {
    table {
      width: 100%;
      border-collapse: collapse;

      td {
        width: 50%;
        padding: 8px 11px;
        color: #fff;
        border: 2px solid #5fc6f1;
      }

      td:first-child {
        font-weight: 600;
        color: #57aac2;
      }
    }
  }
}
</style>
