<!--
 * @Author: liukun
 * @Date: 2024-01-15 11:46:39
 * @LastEditors: liukun
 * @LastEditTime: 2024-02-27 14:24:22
 * @FilePath: \zh-supply-risk-assess\src\components\comprehensive\riskEventAnalyse\indexPage.vue
-->
<script setup lang="ts">
import {ref, defineAsyncComponent, nextTick, onMounted} from 'vue';
import _ from 'lodash';
import {getRiskEventListApi} from '@/api/riskEvent/riskRecognition';
import {filterEmptyQuery, resetBusValue} from '@/utils/dataProcess';
import {listQueryType, riskEventType} from '@/types/index';
const influenceProductSupplier = defineAsyncComponent(() => import('@/components/comprehensive/riskEventAnalyse/influenceProductSupplier.vue'));
const supplierDistribution = defineAsyncComponent(() => import('@/components/comprehensive/riskEventAnalyse/supplierDistribution.vue'));
const modelAnalyse = defineAsyncComponent(() => import('@/components/comprehensive/riskEventAnalyse/modelAnalyse.vue'));
import bus from '@/utils/bus';
type riskEventInfoType = {
  [keyof: string]: number | string | null;
  id: number | null;
  createTime: string;
  eventTime: string;
  eventContent: string;
};
const dialogVisible = ref(false);
// 搜索参数
const defaultListQuery: listQueryType = {
  isIdentify: true,
  startTime: '',
  endTime: '',
  eventContent: '',
  eventStartTime: '',
  eventEndTime: '',
  userName: '',
  pageIndex: 1,
  pageSize: 10,
};
const defaultRiskEventInfo: riskEventInfoType = {
  id: null,
  createTime: '',
  eventTime: '',
  eventContent: '',
};
const listQuery = ref<listQueryType>(_.cloneDeep(defaultListQuery));
const tableData = ref<riskEventType[]>([]); // 风险列表
const multipleTable = ref();
const riskEventInfo = ref<riskEventInfoType>(_.cloneDeep(defaultRiskEventInfo));
const total = ref(0);
const eventId = ref(0);
onMounted(() => {
  resetBusValue(bus);
});
// 选择风险事件
const openRiskList = () => {
  dialogVisible.value = true;
  getList();
};
// 获取已识别的历史风险事件列表
const getList = async () => {
  const params = filterEmptyQuery(listQuery.value);
  const res = await getRiskEventListApi(params);
  tableData.value = res.data.list || [];
  total.value = res.data.count;
  if (!eventId.value) return;
  const row = tableData.value.find(item => item.id === eventId.value);
  if (!row) return;
  nextTick(() => {
    multipleTable.value.setCurrentRow(row);
  });
};
const handleDbclick = (row: riskEventType) => {
  eventId.value = row.id;
  const data: riskEventType = tableData.value.find(item => item.id === eventId.value)!;
  Object.keys(data).forEach(key => {
    riskEventInfo.value[key] = data[key] as string | number;
  });
  dialogVisible.value = false;
};
// dialog关闭
const closeDialog = () => {
  if (!riskEventInfo.value.id || eventId.value === riskEventInfo.value.id) return;
  eventId.value = riskEventInfo.value.id;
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
  <div class="mainBox pad_r_10 height_100 overflow_auto">
    <div class="dis-flex f-7 header font_w_600">
      <div class="item mar_r_10 dis-flex align-items pointer f-8" @click="openRiskList">
        <img src="/images/select_risk_event_icon.png" alt="" class="mar_r_5" />
        <span>选择风险事件</span>
      </div>
    </div>
    <el-dialog v-model="dialogVisible" title="历史风险事件" width="60%" draggable :show-close="false" @close="closeDialog">
      <el-form :model="listQuery" label-width="100px" class="pad_v_10">
        <el-row>
          <el-col :span="12">
            <el-form-item label="录入时间">
              <el-row class="width_100">
                <el-col :span="11"><el-date-picker v-model="listQuery.startTime" type="datetime" placeholder="开始时间" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss"></el-date-picker></el-col>
                <el-col :span="2"> <div class="mar_h_10 text_align_c">~</div></el-col>
                <el-col :span="11"> <el-date-picker v-model="listQuery.endTime" type="datetime" placeholder="结束时间" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss"></el-date-picker></el-col>
              </el-row> </el-form-item
          ></el-col>

          <el-col :span="12">
            <el-form-item label="事件发生时间" label-width="120px">
              <el-row class="width_100">
                <el-col :span="11"><el-date-picker v-model="listQuery.eventStartTime" type="datetime" placeholder="开始时间" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss"></el-date-picker></el-col>
                <el-col :span="2"> <div class="mar_h_10 text_align_c">~</div></el-col>
                <el-col :span="11"> <el-date-picker v-model="listQuery.eventEndTime" type="datetime" placeholder="结束时间" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss"></el-date-picker></el-col>
              </el-row> </el-form-item
          ></el-col>
        </el-row>
        <el-row class="mar_t_20">
          <el-col :span="10"
            ><el-form-item label="录入人员"> <el-input v-model="listQuery.userName" clearable /> </el-form-item
          ></el-col>
          <el-col :span="10">
            <el-form-item label="事件内容"> <el-input v-model="listQuery.eventContent" clearable /> </el-form-item
          ></el-col>
          <el-col :span="4"><el-button class="mar_l_30 f-7 pointer" @click="getList">查询</el-button></el-col></el-row
        >
      </el-form>
      <el-table ref="multipleTable" :data="tableData" max-height="45vh" highlight-current-row @row-dblclick="handleDbclick">
        <el-table-column prop="id" label="编号" min-width="50" align="center" />
        <el-table-column prop="userName" label="录入人员" min-width="80" align="center" />
        <el-table-column prop="createTime" label="录入时间" min-width="120" align="center" />
        <el-table-column prop="eventTime" label="事件发生时间" min-width="120" align="center" />
        <el-table-column prop="eventContent" label="事件内容" min-width="200" align="center" show-overflow-tooltip />
      </el-table>
      <div class="pagination dis-flex flex-x-center mar_v_10">
        <el-pagination :current-page="listQuery.pageIndex" :page-sizes="[10, 20, 50, 100]" small :page-size="listQuery.pageSize" layout="total, prev,pager, next, sizes" :total="total" @size-change="handleSizeChange" @current-change="handleCurrentChange"></el-pagination>
      </div>
    </el-dialog>
    <div class="zh-card">
      <div class="zh-card-header dis-flex flex-x-center p-r">
        <p>风险事件信息</p>
      </div>
      <div class="zh-card-body">
        <div>
          <el-descriptions title="" direction="vertical" :column="4" border class="pad_20">
            <el-descriptions-item label="编号" width="10%">{{ riskEventInfo.id || '-' }}</el-descriptions-item>
            <el-descriptions-item label="发生时间" width="20%">{{ riskEventInfo.eventTime || '-' }}</el-descriptions-item>
            <el-descriptions-item label="录入时间" width="20%">{{ riskEventInfo.createTime || '-' }}</el-descriptions-item>
            <el-descriptions-item label="内容" width="50%">{{ riskEventInfo.eventContent || '-' }} </el-descriptions-item>
          </el-descriptions>
        </div>
      </div>
    </div>
    <influenceProductSupplier :event-id="eventId"></influenceProductSupplier>
    <supplierDistribution :event-id="eventId"></supplierDistribution>
    <modelAnalyse :event-id="eventId"></modelAnalyse>
  </div>
</template>
<style lang="less" scoped>
.header {
  padding: 10px 15px;
  color: #67b3c8;
  background: url('/images/body_header_bg.png') no-repeat 0 0 / 100% 100%;

  .item {
    padding: 7px 50px;
    background: url('/images/body_header_btn_bg.png') no-repeat 0 0 / 100% 100%;
  }
}
</style>
