<!--
 * @Author: liukun
 * @Date: 2024-01-10 14:25:56
 * @LastEditors: liukun
 * @LastEditTime: 2024-02-29 10:03:58
 * @FilePath: \zh-supply-risk-assess\src\components\riskEvent\riskRecognition\riskEventTable.vue
-->
<script setup lang="ts">
import {ref, onMounted} from 'vue';
import _ from 'lodash';
import {ElMessage, ElMessageBox} from 'element-plus';
import {getRiskEventListApi, createRiskEventApi, deleteRiskEventApi, getRiskEventApi, updateRiskEventApi} from '@/api/riskEvent/riskRecognition';
import {filterEmptyQuery} from '@/utils/dataProcess';
import {listQueryType as defaultListQueryType, riskEventType} from '@/types/index';
const emit = defineEmits(['parseEvent']);
onMounted(() => {
  getList();
});
type listQueryType = {
  startTime: string;
  endTime: string;
  eventContent: string;
  eventStartTime: string;
  eventEndTime: string;
  userName: string;
} & defaultListQueryType;

type formDataType = {
  [key: string]: string;
  eventContent: string;
  eventTime: string;
};

// 搜索参数
const defaultListQuery: listQueryType = {
  startTime: '',
  endTime: '',
  eventContent: '',
  eventStartTime: '',
  eventEndTime: '',
  userName: '',
  pageIndex: 1,
  pageSize: 10,
};
// 创建事件参数
const defaultFormData: formDataType = {
  eventContent: '',
  eventTime: '',
};
const listQuery = ref(_.cloneDeep(defaultListQuery)); // 查询信息
const formData = ref(_.cloneDeep(defaultFormData));
const tableData = ref<riskEventType[]>([]); // 风险事件列表
const eventId = ref(0);
const total = ref(0);
const dialogVisible = ref(false);
// 重置筛选条件
const resetGetList = () => {
  listQuery.value = _.cloneDeep(defaultListQuery);
  getList();
};
// 获取列表
const getList = async () => {
  const params = filterEmptyQuery(listQuery.value);
  const res = await getRiskEventListApi(params);
  tableData.value = res.data.list || [];
  total.value = res.data.count;
};
// 添加事件
const addEvent = () => {
  eventId.value = 0;
  formData.value = _.cloneDeep(defaultFormData);
  dialogVisible.value = true;
};
// 编辑事件
const editEvent = async (id: number) => {
  eventId.value = id;
  const res = await getRiskEventApi(id);
  Object.keys(defaultFormData).forEach(key => {
    formData.value[key] = res.data[key];
  });
  dialogVisible.value = true;
};
const operateList = [
  {id: 1, label: '添加', icon: 'add_icon', event: addEvent},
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
// 事件解析
const parseEvent = async (id: number) => {
  emit('parseEvent', id);
};
// 删除事件
const deleteRiskEvent = async (id: number) => {
  ElMessageBox.confirm('删除后不可恢复, 确认吗?', 'Warning', {
    type: 'warning',
  }).then(async () => {
    await deleteRiskEventApi({ids: [id]});
    ElMessage.success('删除成功');
    getList();
  });
};
// 保存
const confim = async () => {
  if (eventId.value) await updateRiskEventApi(eventId.value, formData.value);
  else await createRiskEventApi(formData.value);
  dialogVisible.value = false;
  ElMessage.success((eventId.value ? '编辑' : '添加') + '成功');
  getList();
};
</script>
<template>
  <div class="zh-card history-event-box">
    <div class="zh-card-header dis-flex flex-x-center p-r">
      <p>历史风险事件</p>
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
            ><el-form-item label="录入人员"> <el-input v-model="listQuery.userName" clearable /> </el-form-item
          ></el-col>
        </el-row>
        <el-row class="mar_t_20">
          <el-col :span="6">
            <el-form-item label="事件内容"> <el-input v-model="listQuery.eventContent" clearable /> </el-form-item
          ></el-col>
          <el-col :span="2"><el-button class="mar_l_30 f-7 pointer" @click="getList">查询</el-button></el-col></el-row
        >
      </el-form>
      <el-table :data="tableData" max-height="50vh" highlight-current-row>
        <el-table-column prop="id" label="编号" min-width="50" align="center" />
        <el-table-column prop="createTime" label="录入时间" min-width="120" align="center" />
        <el-table-column prop="userName" label="录入人员" min-width="120" align="center" />
        <el-table-column prop="eventTime" label="事件发生时间" min-width="120" align="center" />
        <el-table-column prop="eventContent" label="事件内容" min-width="200" align="center" show-overflow-tooltip />
        <el-table-column label="操作" min-width="150" align="center">
          <template #default="{row}">
            <div class="dis-flex flex-x-center">
              <span class="mar_r_30 pointer dis-flex align-items" @click="parseEvent(row.id)">
                <img src="/images/table_operation_parse.png" alt="" class="mar_r_10 operation-edit-icon" />
                解析
              </span>
              <span class="mar_r_30 pointer dis-flex align-items" @click="editEvent(row.id)">
                <img src="/images/table_operation_edit.png" alt="" class="mar_r_10 operation-edit-icon" />
                编辑
              </span>
              <span class="dis-flex align-items pointer" @click="deleteRiskEvent(row.id)">
                <img src="/images/table_operation_delete.png" alt="" class="mar_r_10 operation-delete-icon" />
                删除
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
  <el-dialog v-model="dialogVisible" :title="eventId ? '编辑风险事件' : '新增风险事件'" width="35%" draggable :show-close="false">
    <el-form :model="formData" label-width="120px">
      <div class="mar_b_15 event-time">
        <el-form-item label="事件发生时间"><el-date-picker v-model="formData.eventTime" type="datetime" placeholder="选择时间" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss"></el-date-picker> </el-form-item>
      </div>
      <div>
        <el-form-item label="事件内容"> <el-input v-model="formData.eventContent" clearable type="textarea" /> </el-form-item>
      </div>
    </el-form>

    <div class="dialog-footer dis-flex flex-x-center pad_v_20">
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="confim"> 保 存 </el-button>
    </div>
  </el-dialog>
</template>
