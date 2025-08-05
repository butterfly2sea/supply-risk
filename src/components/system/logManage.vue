<script setup lang="ts">
import {ref, onMounted} from 'vue';
import {filterEmptyQuery} from '@/utils/dataProcess';
import dayjs from 'dayjs';
import _ from 'lodash';
import {getLogListApi, exportLogApi} from '@/api/system/logManage';
import {downloadXlsx} from '@/utils/downloadXlsx';
type listQueryType = {
  pageIndex: number;
  pageSize: number;
  endTime: string;
  startTime: string;
  userName: string;
  operateContent: string;
};
const defaultListQuery: listQueryType = {
  pageIndex: 1,
  pageSize: 20,
  endTime: '',
  startTime: '',
  userName: '',
  operateContent: '',
};
onMounted(() => {
  getList();
});
const listQuery = ref<listQueryType>(_.cloneDeep(defaultListQuery)); // 查询信息
const tableData = ref([]); // 日志列表
const total = ref(0);
// 重置筛选条件
const resetGetList = () => {
  listQuery.value = _.cloneDeep(defaultListQuery);
  getList();
};
const getList = async () => {
  const params = _.cloneDeep(filterEmptyQuery(listQuery.value));
  const res = await getLogListApi(params);
  tableData.value = res.data.list || [];
  total.value = res.data.count;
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
const exportLogList = async () => {
  const params = _.cloneDeep(filterEmptyQuery(listQuery.value));
  const res = await exportLogApi(params);
  downloadXlsx({data: res, name: 'data.xlsx'});
};
const operateList = [
  {id: 1, label: '日志导出', icon: 'export_icon', event: exportLogList},
  {id: 2, label: '重置筛选条件', icon: 'reset_icon', event: resetGetList},
];
</script>
<template>
  <div class="mainBox">
    <!-- 日志提醒 -->
    <div class="zh-card">
      <div class="zh-card-header dis-flex flex-x-center p-r">
        <p>操作日志</p>
        <ul class="pad_r_20 dis-flex btn-list f-8 p-a">
          <li v-for="item in operateList" :key="item.id" class="mar_r_10 pointer dis-flex align-items" @click="item.event">
            <img :src="`/images/${item.icon}.png`" alt="" class="mar_r_5" />
            <span>{{ item.label }}</span>
          </li>
        </ul>
      </div>
      <div class="zh-card-body">
        <el-form :model="listQuery" label-width="120px" class="pad_10">
          <el-row>
            <el-col :span="4">
              <el-form-item label="用户名称"> <el-input v-model="listQuery.userName" clearable /> </el-form-item
            ></el-col>
            <el-col :span="8">
              <el-form-item label="操作时间">
                <el-row class="width_100">
                  <el-col :span="10">
                    <el-date-picker v-model="listQuery.startTime" type="datetime" placeholder="选择时间" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss"></el-date-picker>
                  </el-col>
                  <el-col :span="2"> <div class="mar_h_10 text_align_c">~</div></el-col>
                  <el-col :span="10"> <el-date-picker v-model="listQuery.endTime" type="datetime" placeholder="选择时间" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss"></el-date-picker></el-col>
                </el-row> </el-form-item
            ></el-col>
            <el-col :span="4">
              <el-form-item label="操作内容"> <el-input v-model="listQuery.operateContent" clearable /> </el-form-item
            ></el-col>
            <el-col :span="2">
              <el-button class="mar_l_30 f-7 pointer" @click="getList">查询</el-button>
            </el-col>
          </el-row>
        </el-form>
        <el-table :data="tableData" height="72vh" highlight-current-row>
          <el-table-column prop="id" label="编号" min-width="80" align="center" />
          <el-table-column prop="userName" label="用户名称" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="createTime" label="操作时间" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="operateContent" label="操作内容" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="remark" label="备注" min-width="100" align="center" show-overflow-tooltip />
        </el-table>
        <div class="pagination dis-flex flex-x-center mar_v_10">
          <el-pagination :current-page="listQuery.pageIndex" :page-sizes="[20, 50, 100]" small :page-size="listQuery.pageSize" layout="total, prev,pager, next, sizes" :total="total" @size-change="handleSizeChange" @current-change="handleCurrentChange"></el-pagination>
        </div>
      </div>
    </div>
  </div>
</template>
