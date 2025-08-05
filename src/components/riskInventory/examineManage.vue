<!--
 * @Author: liukun
 * @Date: 2023-12-15 10:15:55
 * @LastEditors: liukun
 * @LastEditTime: 2024-02-28 14:55:31
 * @FilePath: \zh-supply-risk-assess\src\components\riskInventory\examineManage.vue
-->
<script setup lang="ts">
import {ref, onMounted} from 'vue';
import _ from 'lodash';
import {getScoreListApi, exportScoreApi} from '@/api/riskInventory/examineManage';
import {downloadXlsx} from '@/utils/downloadXlsx';
type listQueryType = {
  resolution: string;
  startTime: string;
  endTime: string;
  pageIndex: number;
  pageSize: number;
};
onMounted(() => {
  getList();
});
const defaultListQuery: listQueryType = {
  resolution: '',
  startTime: '',
  endTime: '',
  pageIndex: 1,
  pageSize: 10,
};
const listQuery = ref<listQueryType>(_.cloneDeep(defaultListQuery)); // 查询信息
const tableData = ref([]); // 待处理风险列表
const total = ref(0);

// 重置筛选条件
const resetGetList = () => {
  listQuery.value = Object.assign(defaultListQuery, {pageIndex: 1, pageSize: 10});
  getList();
};
// 导出排名和风险明细
const exportSource = async () => {
  const res = await exportScoreApi(listQuery.value);
  downloadXlsx({data: res, name: '排名.xlsx'});
};
const operateList = [
  {id: 1, label: '重置筛选条件', icon: 'reset_icon', event: resetGetList},
  {id: 2, label: '导出排名和风险明细', icon: 'export_icon', event: exportSource},
];
// 获取列表
const getList = async () => {
  if (listQuery.value.endTime) {
    listQuery.value.endTime = formatToToday235959(listQuery.value.endTime);
  }
  const res = await getScoreListApi(listQuery.value);
  tableData.value = res.data.list || [];
  total.value = res.data.count;
};
const handleSizeChange = (val: number) => {
  listQuery.value.pageIndex = 1;
  listQuery.value.pageSize = val;
};
const handleCurrentChange = (val: number) => {
  listQuery.value.pageIndex = val;
};
const formatToToday235959 = (dateString: string) => {
  const date = new Date(dateString);
  const timeZoneOffset = date.getTimezoneOffset();
  date.setHours(23, 59, 59, 999);
  date.setMinutes(date.getMinutes() - timeZoneOffset);
  return date.toISOString().slice(0, 19).replace('T', ' ');
};
</script>
<template>
  <div class="mainBox pad_r_10">
    <!-- 风险提醒 -->
    <div class="zh-card risk-remind-box">
      <div class="zh-card-header dis-flex flex-x-center p-r">
        <p>风险主责单位</p>
        <ul class="pad_r_20 dis-flex btn-list f-8 p-a">
          <li v-for="item in operateList" :key="item.id" class="mar_r_10 pointer dis-flex align-items" @click="item.event">
            <img :src="`/images/${item.icon}.png`" alt="" class="mar_r_5" />
            <span>{{ item.label }}</span>
          </li>
        </ul>
      </div>
      <div class="zh-card-body">
        <div class="f-7 col_666 pad_v_5">单位名称可通过逗号（，）分割进行联合查询</div>
        <el-form :model="listQuery" label-width="120px" class="pad_b_10">
          <el-row>
            <el-col :span="4">
              <el-form-item label="单位名称"> <el-input v-model="listQuery.resolution" clearable /> </el-form-item
            ></el-col>
            <el-col :span="8">
              <el-form-item label="时间区间">
                <el-row class="width_100">
                  <el-col :span="10"><el-date-picker v-model="listQuery.startTime" placeholder="开始日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD HH:mm:ss"></el-date-picker></el-col>
                  <el-col :span="2"> <div class="mar_h_10 text_align_c">~</div></el-col>
                  <el-col :span="10"> <el-date-picker v-model="listQuery.endTime" placeholder="结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD HH:mm:ss"></el-date-picker></el-col>
                </el-row>
              </el-form-item>
            </el-col>
            <el-col :span="2"> <el-button class="mar_l_30 f-7 pointer" @click="getList">查询</el-button></el-col>
          </el-row>
        </el-form>

        <el-table :data="tableData" height="52vh" highlight-current-row>
          <el-table-column prop="rank" label="排名" min-width="80" align="center" />
          <el-table-column prop="resolution" label="单位名称" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="count" label="风险条数" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="resolveCount" label="解决条数" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="resolvePercentage" label="解决占比" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="score" label="打分" min-width="150" align="center" show-overflow-tooltip />
        </el-table>
        <div class="pagination dis-flex flex-x-center mar_v_5">
          <el-pagination :current-page="listQuery.pageIndex" :page-sizes="[10, 20, 50, 100]" small :page-size="listQuery.pageSize" layout="total, prev,pager, next, sizes" :total="total" @size-change="handleSizeChange" @current-change="handleCurrentChange"></el-pagination>
        </div>
      </div>
    </div>
    <div class="zh-card statistics-box">
      <div class="zh-card-header dis-flex flex-x-center p-r">
        <p>打分标准说明</p>
      </div>
      <div class="zh-card-body dis-flex flex-x-between"></div>
    </div>
  </div>
</template>
<style lang="less" scoped>
.risk-remind-box {
  .zh-card-header {
    .explain {
      left: 0;
      padding: 0 20px;
    }
  }

  .zh-card-body {
    // padding: 0 20px 10px;

    .risk-detail-box {
      .header {
        height: 5vh;
        font-size: 16px;
        font-weight: 600;
        line-height: 5vh;
        background: url('/images/riskInventory/evaluate/risk_detail_bg.png') no-repeat 0 0 / 100% 100%;
      }
    }
  }
}

.statistics-box {
  .zh-card-body {
    padding: 40px;

    .item {
      width: 300px;
      height: 70px;
      background: url('/images/riskInventory/evaluate/index_bg.png') no-repeat 0 0 / 100% 100%;

      .value {
        text-shadow: 2px 2px 8px #225e8b, -2px -2px 8px #225e8b, 2px -2px 8px #225e8b, -2px 2px 8px #225e8b;
      }
    }
  }
}
</style>
