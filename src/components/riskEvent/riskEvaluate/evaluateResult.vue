<!--
 * @Author: liukun
 * @Date: 2024-01-10 10:07:57
 * @LastEditors: liukun
 * @LastEditTime: 2024-02-29 09:32:18
 * @FilePath: \zh-supply-risk-assess\src\components\riskEvent\riskEvaluate\evaluateResult.vue
-->
<script setup lang="ts">
import {ref, onMounted} from 'vue';
import _ from 'lodash';
import {getEvaluteResultApi} from '@/api/riskEvent/riskEvaluate';
import {getGradingDataApi} from '@/api/riskEvent/earlyWarning';
import {listQueryType, riksProductType} from '@/types/index';
import {eventWarningType} from '@/types/index';
import bus from '@/utils/bus';
import {resetBusValue} from '@/utils/dataProcess';
bus.on('eventAssess', data => {
  if (!(data as {id: number}).id) return (tableData.value = []);
  eventId.value = (data as {id: number}).id;
  getList();
});
const defaultListQuery: listQueryType = {
  pageIndex: 1,
  pageSize: 10,
};
const eventId = ref(0);
const listQuery = ref<listQueryType>(_.cloneDeep(defaultListQuery)); // 查询信息
const tableData = ref<riksProductType[]>([]); // 待处理风险列表
const total = ref(0);
const productId = ref(0);
const loading = ref(false);
onMounted(() => {
  resetBusValue(bus);
});
// 获取列表
const getList = () => {
  loading.value = true;
  getEvaluteResultApi(eventId.value, listQuery.value)
    .then(async (res: {data: {list: riksProductType[]; count: number}}) => {
      const warningRes = (await getGradingDataApi()).data?.list || [];
      const influenceWarns = warningRes.filter((item: eventWarningType) => item.categoryName === 'influenceLevel');
      const riskIndexWarns = warningRes.filter((item: eventWarningType) => item.categoryName === 'riskIndex');
      res.data.list.forEach((i: riksProductType) => {
        i.influenceColor = influenceWarns.length ? influenceWarns.find((item: eventWarningType) => item.level === Number(i.levelInfluenceLevel))?.color || '' : '';
        i.riskIndexColor = riskIndexWarns.length ? riskIndexWarns.find((item: eventWarningType) => item.level === Number(i.levelRiskIndex))?.color || '' : '';
      });
      tableData.value = res.data.list || [];
      total.value = res.data.count;
      bus.emit('productRiskDetail', {product: '', id: 0});
    })
    .finally(() => {
      loading.value = false;
    });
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
// 型号风险明细
const getProductRiskDetail = (row: riksProductType) => {
  if (row.id === productId.value) return;
  productId.value = row.id;
  bus.emit('productRiskDetail', {product: row.product, id: row.id});
};
</script>
<template>
  <div class="zh-card">
    <div class="zh-card-header dis-flex flex-x-center p-r">
      <p>{{ eventId ? `事件编号${eventId}的` : '' }}评估结果</p>
    </div>
    <div class="zh-card-body">
      <el-table v-loading="loading" :data="tableData" max-height="50vh" highlight-current-row>
        <el-table-column prop="productId" label="编号" min-width="50" align="center" />
        <el-table-column prop="product" label="影响型号" min-width="100" align="center" />
        <el-table-column prop="capacity" label="影响产能" min-width="100" align="center" />
        <el-table-column label="风险影响程度" min-width="100" align="center">
          <template #default="{row}">
            <div class="dis-flex flex-x-center">
              <p class="warning-bg" :style="{background: row.influenceColor}">
                {{ row.influenceLevel }}
              </p>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="风险指数" min-width="100" align="center">
          <template #default="{row}">
            <div class="dis-flex flex-x-center">
              <p class="warning-bg" :style="{background: row.riskIndexColor}">
                {{ row.riskIndex }}
              </p>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="150" align="center">
          <template #default="{row}">
            <div class="dis-flex flex-x-center">
              <span class="pointer dis-flex align-items" @click="getProductRiskDetail(row)">
                <img src="/images/table_operation_parse.png" alt="" class="mar_r_10 operation-edit-icon" />
                风险明细
              </span>
            </div>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination dis-flex flex-x-center mar_v_5">
        <el-pagination :current-page="listQuery.pageIndex" :page-sizes="[10, 20, 50, 100]" small :page-size="listQuery.pageSize" layout="total, prev,pager, next, sizes" :total="total" @size-change="handleSizeChange" @current-change="handleCurrentChange"></el-pagination>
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
</style>
