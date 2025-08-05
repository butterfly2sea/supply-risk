<!--
 * @Author: liukun
 * @Date: 2024-01-10 14:38:58
 * @LastEditors: liukun
 * @LastEditTime: 2024-02-29 10:03:42
 * @FilePath: \zh-supply-risk-assess\src\components\riskEvent\riskRecognition\recognitionRiskResultTable.vue
-->
<script setup lang="ts">
import {ref} from 'vue';
import _ from 'lodash';
import {listQueryType as defaultListQueryType, riskEventType} from '@/types/index';
import {getRecognitionRiskApi, createRecognitionRiskApi} from '@/api/riskEvent/riskRecognition';
import {ElMessage} from 'element-plus';
type listQueryType = {
  area: string;
  product: string;
  supplier: string;
} & defaultListQueryType;
type fillDataType = {
  [key: string]: number;
  riskDuration: number;
  riskProbability: number;
  capacityRatio: number;
};
const defaultListQuery: listQueryType = {
  pageIndex: -1,
  pageSize: -1,
  area: '',
  product: '',
  supplier: '',
};

const listQuery = ref(_.cloneDeep(defaultListQuery)); // 查询信息
const fillData: fillDataType = {
  riskDuration: 0,
  riskProbability: 0,
  capacityRatio: 0,
}; // 列表填充数据
const tableData = ref<riskEventType[]>([]); // 识别的风险列表
const total = ref(0);
const eventId = ref(0);
// 获取列表
const getList = async () => {
  const res = await getRecognitionRiskApi(listQuery.value);
  tableData.value = res.data.list || [];
  tableData.value.forEach((item: riskEventType) => {
    Object.keys(fillData).forEach(i => {
      item[i] = fillData[i];
    });
  });
  total.value = res.data.count;
};
// const handleSizeChange = (val: number) => {
//   listQuery.value.pageIndex = 1;
//   listQuery.value.pageSize = val;
//   getList();
// };
// const handleCurrentChange = (val: number) => {
//   listQuery.value.pageIndex = val;
//   getList();
// };
// 显示输入框编辑
const showInput = (row: {[key: string]: string | boolean | number}, column: {property: string}) => {
  row[column.property + 'Show'] = true;
};
// 隐藏输入框编辑
const hideInput = async (row: {[key: string]: string | boolean | number}, column: {property: string}) => {
  row[column.property + 'Show'] = false;
};
// 保存风险识别
const saveRiskResult = async () => {
  const list = _.cloneDeep(tableData.value).map(i => {
    return {...i, eventId: eventId.value};
  });
  await createRecognitionRiskApi({list});
  ElMessage.success('保存成功');
};
// 重置列表和查询条件
const resetList = () => {
  listQuery.value = _.cloneDeep(defaultListQuery);
  tableData.value = [];
};
// 获取列表预处理
const proGetList = (eId: number, parseData: riskEventType) => {
  eventId.value = eId;
  Object.keys(listQuery.value).forEach(key => {
    if (Object.keys(parseData).includes(key)) listQuery.value[key] = parseData[key];
  });
  Object.keys(fillData).forEach(key => {
    fillData[key] = parseData[key] as number;
  });
  getList();
};
defineExpose({resetList, proGetList});
</script>
<template>
  <div class="zh-card">
    <div class="zh-card-header dis-flex flex-x-center p-r">
      <p>识别到的风险</p>
    </div>
    <div class="zh-card-body">
      <el-table :data="tableData" max-height="50vh" highlight-current-row>
        <el-table-column prop="supplier" label="供应商" min-width="100" align="center" />
        <el-table-column prop="product" label="产品" min-width="100" align="center" />
        <el-table-column prop="capacity" label="产能" min-width="50" align="center" />
        <el-table-column prop="riskDuration" label="持续天数" min-width="50" align="center">
          <template #default="{row, column}">
            <div class="dis-flex align-items flex-x-center">
              <span v-if="!row[column.property + 'Show']">{{ row.riskDuration }}</span>
              <el-input v-else v-model.number="row.riskDuration" v-focus @blur="hideInput(row, column)" />
              <img v-if="!row[column.property + 'Show']" src="/images/edit_icon.png" alt="" class="pointer mar_l_10" @click="showInput(row, column)" />
              <el-icon v-else class="pointer mar_l_10"><Select /></el-icon>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="riskProbability" label="发生概率(%)" min-width="50" align="center">
          <template #default="{row, column}">
            <div class="dis-flex align-items flex-x-center">
              <span v-if="!row[column.property + 'Show']">{{ row.riskProbability }}</span>
              <el-input v-else v-model.number="row.riskProbability" v-focus @blur="hideInput(row, column)" />
              <img v-if="!row[column.property + 'Show']" src="/images/edit_icon.png" alt="" class="pointer mar_l_10" @click="showInput(row, column)" />
              <el-icon v-else class="pointer mar_l_10"><Select /></el-icon>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="capacityRatio" label="产能降低比例(%)" min-width="50" align="center">
          <template #default="{row, column}">
            <div class="dis-flex align-items flex-x-center">
              <span v-if="!row[column.property + 'Show']">{{ row.capacityRatio }}</span>
              <el-input v-else v-model.number="row.capacityRatio" v-focus @blur="hideInput(row, column)" />
              <img v-if="!row[column.property + 'Show']" src="/images/edit_icon.png" alt="" class="pointer mar_l_10" @click="showInput(row, column)" />
              <el-icon v-else class="pointer mar_l_10"><Select /></el-icon>
            </div>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination dis-flex flex-x-end mar_v_5">
        <!-- <el-pagination :current-page="listQuery.pageIndex" :page-sizes="[10, 20, 50, 100]" small :page-size="listQuery.pageSize" layout="total, prev,pager, next, sizes" :total="total" @size-change="handleSizeChange" @current-change="handleCurrentChange"></el-pagination> -->
        <el-button v-if="tableData.length" class="save-risk-recognition-result" @click="saveRiskResult">保存风险识别结果</el-button>
      </div>
    </div>
  </div>
</template>
<style lang="less" scoped>
.save-risk-recognition-result {
  // right: 0;
}
</style>
