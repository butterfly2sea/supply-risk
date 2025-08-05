<!--
 * @Author: liukun
 * @Date: 2024-01-10 10:07:57
 * @LastEditors: liukun
 * @LastEditTime: 2024-03-04 15:08:41
 * @FilePath: \zh-supply-risk-assess\src\components\riskEvent\riskEvaluate\recognitionRiskEvent.vue
-->
<script setup lang="ts">
import {ref, onMounted} from 'vue';
import {ElMessage} from 'element-plus';
import _ from 'lodash';
import {colorPickerStore} from '@/pinia/colorPicker';
import {mainStore} from '@/pinia/main';
import {getRiskEventListApi, getSaveRecognitionRiskApi} from '@/api/riskEvent/riskRecognition';
import {saveApi, getGradingDataApi} from '@/api/riskEvent/earlyWarning';
import ColorPicker from '@/components/riskEvent/riskEvaluate/colorPicker.vue';
import {filterEmptyQuery, resetBusValue} from '@/utils/dataProcess';
import {listQueryType as defaultListQueryType, riskEventType} from '@/types/index';
import bus from '@/utils/bus';
onMounted(() => {
  resetBusValue(bus);
  getList();
});
type listQueryType = {
  startTime: string;
  endTime: string;
  eventContent: string;
  eventStartTime: string;
  eventEndTime: string;
  userName: string;
  isIdentify: boolean;
} & defaultListQueryType;
type riskListQueryType = {
  eventId: number;
} & defaultListQueryType;
type warningListType = {
  level: number;
  value: string;
  color: string;
  categoryName: string;
};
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
const defaultRiskListQuery: riskListQueryType = {
  eventId: 0,
  pageIndex: 1,
  pageSize: 10,
};
const listQuery = ref(_.cloneDeep(defaultListQuery)); // 查询信息
const riskListQuery = ref(_.cloneDeep(defaultRiskListQuery)); // 查询信息
const tableData = ref<riskEventType[]>([]); // 已识别的历史风险事件列表
const tableRef = ref();
const total = ref(0);
const riskTableData = ref<riskEventType[]>([]); // 风险列表
const riskTotal = ref(0);
const dialogVisible = ref(false);
const warningVisible = ref(false);
const dialogKey = ref(0);
const colorPickerState = colorPickerStore();
const store = mainStore();
// 重置筛选条件
const resetGetList = () => {
  listQuery.value = _.cloneDeep(defaultListQuery);
  getList();
};
// 获取已识别的历史风险事件列表
const getList = async () => {
  const params = filterEmptyQuery(listQuery.value);
  const res = await getRiskEventListApi(params);
  tableData.value = res.data.list || [];
  total.value = res.data.count;
  // if (tableData.value.length) tableRef.value?.setCurrentRow(tableData.value[0]);
  // eventAssess(tableData.value[0]?.id || 0);
};
// 获取风险事件下的风险列表
const getRiskList = async () => {
  const res = await getSaveRecognitionRiskApi(riskListQuery.value);
  riskTableData.value = res.data.list || [];
  riskTotal.value = res.data.count;
};
// 预警管理弹窗
const openWarning = async () => {
  getGradingDataApi()
    .then((res: {data: {list: warningListType[]}}) => {
      if (!res.data.list?.length) return;
      store.colorPickerKeys.forEach(item => {
        const category = [{value: '0-0', color: 'rgba(0,0,0,1)'}, ...res.data.list.filter((i: warningListType) => i.categoryName === item.key)];
        colorPickerState[item.key].points = category.map((i, index) => {
          return {id: colorPickerState[item.key].points[index].id, left: Number(i.value.split('-')[1]), ...splitRgba(i.color)};
        });
      });
    })
    .finally(() => {
      dialogKey.value++;
      warningVisible.value = true;
    });
};
const save = async () => {
  let params: warningListType[] = [];
  store.colorPickerKeys.forEach(item => {
    const processCategory = colorPickerState[item.key].points.filter(i => i.left > 0).sort((a, b) => a.left - b.left);
    const category = processCategory.map((i, index) => {
      return {value: `${index ? processCategory[index - 1].left : 0}-${i.left}`, categoryName: item.key, level: index + 1, color: `rgba(${i.red},${i.green},${i.blue},${i.alpha})`};
    });
    params = [...params, ...category];
  });
  await saveApi({list: params});
  ElMessage.success('保存成功');
};
const splitRgba = (rgba: string) => {
  // 使用正则表达式匹配输入的字符串，提取其中的数字部分
  const matches = rgba.match(/\d+(\.\d+)?/g)!;
  // 将提取到的数字转换为整数或浮点数，并构造对象返回
  return {
    red: parseInt(matches[0]),
    green: parseInt(matches[1]),
    blue: parseInt(matches[2]),
    alpha: parseFloat(matches[3]),
  };
};
const operateList = [
  {id: 1, label: '预警管理', icon: 'reset_icon', event: openWarning},
  {id: 2, label: '重置筛选条件', icon: 'reset_icon', event: resetGetList},
];
const handleSizeChange = (val: number) => {
  listQuery.value.pageIndex = 1;
  listQuery.value.pageSize = val;
  getList();
};
const handleCurrentChange = (val: number) => {
  listQuery.value.pageIndex = val;
  getList();
};
const riskHandleSizeChange = (val: number) => {
  riskListQuery.value.pageIndex = 1;
  riskListQuery.value.pageSize = val;
  getRiskList();
};
const riskHandleCurrentChange = (val: number) => {
  riskListQuery.value.pageIndex = val;
  getRiskList();
};
// 查看风险信息
const viewRiskInfo = (id: number) => {
  dialogVisible.value = true;
  riskListQuery.value = _.cloneDeep(defaultRiskListQuery);
  riskListQuery.value.eventId = id;
  getRiskList();
};
// 事件评估
const eventAssess = (id: number) => {
  bus.emit('eventAssess', {id});
  bus.emit('getEventId', {eventId: id});
};
</script>
<template>
  <div class="zh-card">
    <div class="zh-card-header dis-flex flex-x-center p-r">
      <p>已识别的历史风险事件</p>
      <ul class="pad_r_20 dis-flex btn-list f-8 p-a">
        <li v-for="item in operateList" :key="item.id" class="mar_r_10 pointer dis-flex align-items" @click="item.event">
          <img :src="`/images/${item.icon}.png`" alt="" class="mar_r_5" />
          <span>{{ item.label }}</span>
        </li>
      </ul>
    </div>
    <div class="zh-card-body">
      <el-form :model="listQuery" label-width="120px" class="pad_v_10">
        <el-row>
          <el-col :span="9">
            <el-form-item label="录入时间">
              <el-row class="width_100">
                <el-col :span="10"><el-date-picker v-model="listQuery.startTime" type="datetime" placeholder="开始时间" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss"></el-date-picker></el-col>
                <el-col :span="2"> <div class="mar_h_10 text_align_c">~</div></el-col>
                <el-col :span="10"> <el-date-picker v-model="listQuery.endTime" type="datetime" placeholder="结束时间" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss"></el-date-picker></el-col>
              </el-row> </el-form-item
          ></el-col>

          <el-col :span="9">
            <el-form-item label="事件发生时间">
              <el-row class="width_100">
                <el-col :span="10"><el-date-picker v-model="listQuery.eventStartTime" type="datetime" placeholder="开始时间" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss"></el-date-picker></el-col>
                <el-col :span="2"> <div class="mar_h_10 text_align_c">~</div></el-col>
                <el-col :span="10"> <el-date-picker v-model="listQuery.eventEndTime" type="datetime" placeholder="结束时间" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss"></el-date-picker></el-col>
              </el-row> </el-form-item
          ></el-col>
          <el-col :span="6"
            ><el-form-item label="录入人员"> <el-input v-model="listQuery.username" clearable /> </el-form-item
          ></el-col>
        </el-row>
        <el-row class="mar_t_20">
          <el-col :span="6">
            <el-form-item label="事件内容"> <el-input v-model="listQuery.eventContent" clearable /> </el-form-item
          ></el-col>
          <el-col :span="2"><el-button class="mar_l_30 f-7 pointer" @click="getList">查询</el-button></el-col></el-row
        >
      </el-form>
      <!-- @current-change="handleCurrentRow" -->
      <el-table ref="tableRef" :data="tableData" max-height="50vh" highlight-current-row>
        <el-table-column prop="id" label="编号" min-width="50" align="center" />
        <el-table-column prop="createTime" label="录入时间" min-width="120" align="center" />
        <el-table-column prop="userName" label="录入人员" min-width="120" align="center" />
        <el-table-column prop="eventTime" label="事件发生时间" min-width="120" align="center" />
        <el-table-column prop="eventContent" label="事件内容" min-width="200" align="center" show-overflow-tooltip />
        <el-table-column label="风险信息" min-width="150" align="center">
          <template #default="{row}">
            <div class="dis-flex flex-x-center">
              <span class="pointer dis-flex align-items" @click.stop="viewRiskInfo(row.id)">
                <img src="/images/table_operation_parse.png" alt="" class="mar_r_10 operation-edit-icon" />
                查看风险信息
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="150" align="center">
          <template #default="{row}">
            <div class="dis-flex flex-x-center">
              <span class="pointer dis-flex align-items" @click="eventAssess(row.id)">
                <img src="/images/table_operation_parse.png" alt="" class="mar_r_10 operation-edit-icon" />
                事件评估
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
  <el-dialog v-model="dialogVisible" title="风险信息" width="50%" draggable :show-close="false">
    <el-table :data="riskTableData" max-height="50vh" highlight-current-row>
      <el-table-column prop="id" label="编号" min-width="50" align="center" />
      <el-table-column prop="supplier" label="供应商" min-width="90" align="center" show-overflow-tooltip />
      <el-table-column prop="product" label="产品" min-width="90" align="center" show-overflow-tooltip />
      <el-table-column prop="capacity" label="产能" min-width="50" align="center" />
      <el-table-column prop="riskDuration" label="持续天数" min-width="60" align="center" />
      <el-table-column prop="riskProbability" label="发生概率(%)" min-width="80" align="center" />
      <el-table-column prop="capacityRatio" label="产能降低比例(%)" min-width="100" align="center" />
    </el-table>
    <div class="pagination dis-flex flex-x-center mar_v_5">
      <el-pagination :current-page="riskListQuery.pageIndex" :page-sizes="[10, 20, 50, 100]" small :page-size="riskListQuery.pageSize" layout="total, prev,pager, next, sizes" :total="riskTotal" @size-change="riskHandleSizeChange" @current-change="riskHandleCurrentChange"></el-pagination>
    </div>
  </el-dialog>
  <el-dialog :key="dialogKey" v-model="warningVisible" title="预警管理" width="50%">
    <div class="dis-flex flex-x-end"><el-button @click="save">保存</el-button></div>
    <div class="dis-flex">
      <div v-for="(item, index) in store.colorPickerKeys" :key="item.key" :class="!(index % 2) ? 'cutting-line' : ''" class="item-zh-card flex-box mar_t_25 p-r">
        <div class="dis-flex flex-x-center p-r">
          <p class="f-10 mar_b_10">{{ item.title }}</p>
        </div>
        <div class="dis-flex flex-x-center comp-template">
          <ColorPicker :category="item.key"></ColorPicker>
        </div>
      </div>
    </div>
  </el-dialog>
</template>
<style lang="less" scoped>
.item-zh-card {
  height: 425px;
}

.cutting-line::before {
  position: absolute;
  top: 0;
  right: 0;
  width: 2px;
  height: 100%;
  background: url('/images/color_picker_cutting_line.png') no-repeat 0 0 / 100% 100%;
  content: '';
}
</style>
