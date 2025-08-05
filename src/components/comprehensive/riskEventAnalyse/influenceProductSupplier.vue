<!--
 * @Author: liukun
 * @Date: 2024-01-15 11:50:47
 * @LastEditors: liukun
 * @LastEditTime: 2024-02-29 09:30:50
 * @FilePath: \zh-supply-risk-assess\src\components\comprehensive\riskEventAnalyse\influenceProductSupplier.vue
-->
<script setup lang="ts">
import {ref, watch} from 'vue';
import _ from 'lodash';
import {getSaveRecognitionRiskApi} from '@/api/riskEvent/riskRecognition';
import {listQueryType, riksProductType} from '@/types/index';
const tableData = ref<riksProductType[]>([]);
const total = ref(0);
const loading = ref(false);
const eventId = ref(0);
const defaultListQuery: listQueryType = {
  pageIndex: 1,
  pageSize: 10,
};
const props = defineProps({
  eventId: {
    type: Number,
    required: true,
  },
});
watch(
  () => props.eventId,
  newV => {
    eventId.value = newV;
    getList();
  }
);
const getList = () => {
  loading.value = true;
  getSaveRecognitionRiskApi({...listQuery.value, eventId: eventId.value})
    .then((res: {data: {list: riksProductType[]; count: number}}) => {
      tableData.value = res.data.list || [];
      total.value = res.data.count;
    })
    .finally(() => {
      loading.value = false;
    });
};
const listQuery = ref<listQueryType>(_.cloneDeep(defaultListQuery));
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
      <p id="title">风险影响产品与供应商</p>
    </div>
    <div class="zh-card-body">
      <el-table v-loading="loading" element-loading-text="数据加载中..." :data="tableData" max-height="50vh">
        <el-table-column prop="id" label="编号" min-width="50" align="center" />
        <el-table-column prop="supplier" label="供应商" min-width="90" align="center" show-overflow-tooltip />
        <el-table-column prop="product" label="产品" min-width="90" align="center" show-overflow-tooltip />
        <el-table-column prop="capacity" label="产能" min-width="50" align="center" />
        <el-table-column prop="riskDuration" label="持续天数" min-width="60" align="center" />
        <el-table-column prop="riskProbability" label="发生概率(%)" min-width="80" align="center" />
        <el-table-column prop="capacityRatio" label="产能降低比例(%)" min-width="100" align="center" />
      </el-table>
      <div class="pagination dis-flex flex-x-center mar_v_10">
        <el-pagination :current-page="listQuery.pageIndex" :page-sizes="[10, 20, 50, 100]" small :page-size="listQuery.pageSize" layout="total, prev,pager, next, sizes" :total="total" @size-change="handleSizeChange" @current-change="handleCurrentChange"></el-pagination>
      </div>
    </div>
  </div>
</template>
