<!--
 * @Author: liukun
 * @Date: 2023-12-15 10:15:55
 * @LastEditors: liukun
 * @LastEditTime: 2024-02-29 15:17:14
 * @FilePath: \zh-supply-risk-assess\src\components\riskInventory\riskEvaluate.vue
-->
<script setup lang="ts">
import {ref, onMounted} from 'vue';
import _ from 'lodash';
import dayjs from 'dayjs';
import {getListApi} from '@/api/riskInventory/evaluate';
import {getRiskListApi} from '@/api/riskInventory/inventory';
import {filterEmptyQuery} from '@/utils/dataProcess';
import {riskType} from '@/types/index';
import riskDetailPanel from '@/components/riskDetailPanel.vue';
const riskReasons = riskReasonList;
onMounted(() => {
  getList();
});
type listQueryType = {
  pageIndex: number;
  pageSize: number;
  affectedModel: string;
  sumCount?: number;
  riskIndex?: number;
};
const defaultListQuery: listQueryType = {
  affectedModel: '',
  pageIndex: 1,
  pageSize: 10,
};
const defaulModeltListQuery: riskType = {
  causeOfRisk: '',
  resolveRiskYear: '',
  riskSolutions: '',
  riskResolutionBasis: '',
  unableResolveCause: '',
  resource: '',
  // modelField: '',
  riskImpact: '',
  riskLeadingResolution: '',
  riskLevel: '',
  riskPoint: '',
  nature: '',
  group: '',
  isResolve: 0,
  pageIndex: 1,
  pageSize: 10,
};
const listQuery = ref(_.cloneDeep(defaultListQuery)); // 查询信息
const modelListQuery = ref(_.cloneDeep(defaulModeltListQuery)); // 查询信息
const affectedModel = ref<string>(''); // 型号名称
const tableData = ref([]); // 待处理风险列表
const modelTableData = ref([]); // 风险影响型号列表
const total = ref(0);
const modelTotal = ref(0);
const riskDetail = ref<riskType>({});
const dialogVisible = ref(false);
const riskLevelList = [
  {
    value: '低',
    label: '低',
  },
  {
    value: '中',
    label: '中',
  },
  {
    value: '高',
    label: '高',
  },
];
const resolveStatusMap = [
  {
    label: '全部',
    value: 0,
    color: '',
  },
  {
    label: '未解决',
    value: 1,
    color: '#e6a23c',
  },
  {
    label: '已解决',
    value: 2,
    color: '#67c23a',
  },

  {
    label: '无法解决',
    value: 3,
    color: '#f56c6c',
  },
];
// 重置筛选条件
const resetGetList = () => {
  listQuery.value = _.cloneDeep(defaultListQuery);
  getList();
};
// 获取列表
const getList = async () => {
  const params = _.cloneDeep(filterEmptyQuery(listQuery.value));
  const res = await getListApi(params);
  tableData.value = res.data.list || [];
  total.value = res.data.count;
  modelTableData.value = [];
};
const operateList = [
  {id: 1, label: '重置筛选条件', icon: 'reset_icon', event: resetGetList},
  // {id: 2, label: '更新风险指数', icon: 'update_icon', event: getList},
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
const modelHandleSizeChange = (val: number) => {
  modelListQuery.value.pageIndex = 1;
  modelListQuery.value.pageSize = val;
  getModelDetail();
};
const modelHandleCurrentChange = (val: number) => {
  modelListQuery.value.pageIndex = val;
  getModelDetail();
};
// 点击当前行
const handleCurrentRow = (row: {affectedModel: string}) => {
  if (!row) return;
  affectedModel.value = row.affectedModel;
  getModelDetail();
};
// 获取型号详情
const getModelDetail = async () => {
  const params = _.cloneDeep(filterEmptyQuery(modelListQuery.value));
  if (params?.riskLevel) params.riskLevel = (params.riskLevel as unknown as string[]).join();
  if (params?.nature) params.nature = (params.nature as unknown as string[]).join();
  const res = await getRiskListApi({...params, affectedModel: affectedModel.value});
  modelTableData.value = res.data.list || [];
  modelTotal.value = res.data.count;
};
// 获取风险详情
const getRiskDetail = async (row: riskType) => {
  riskDetail.value = row;
  dialogVisible.value = true;
};
const getResolveStatus = (status: number) => {
  return resolveStatusMap.find(i => i.value === status)!;
};
</script>
<template>
  <div class="mainBox pad_r_10 height_100 overflow_auto">
    <!-- 各型号待处理风险 -->
    <div class="zh-card risk-remind-box">
      <div class="zh-card-header dis-flex flex-x-center p-r">
        <p class="p-a explain">风险指数计算说明：求和分（低-1分, 中-3分, 高-5分）</p>
        <p>各型号待处理风险</p>
        <ul class="pad_r_20 dis-flex btn-list f-8 p-a">
          <li v-for="item in operateList" :key="item.id" class="mar_r_10 pointer dis-flex align-items" @click="item.event">
            <img :src="`/images/${item.icon}.png`" alt="" class="mar_r_5" />
            <span>{{ item.label }}</span>
          </li>
        </ul>
      </div>
      <div class="zh-card-body">
        <div class="f-7 col_666 pad_v_5">涉及型号可通过逗号（，）分割进行联合查询</div>
        <el-form :model="listQuery" label-width="120px" class="pad_b_10">
          <el-row>
            <el-col :span="4">
              <el-form-item label="型号"> <el-input v-model="listQuery.affectedModel" clearable /> </el-form-item
            ></el-col>
            <el-col :span="2"><el-button class="mar_l_30 f-7 pointer" @click="getList">查询</el-button></el-col>
          </el-row>
        </el-form>
        <el-table :data="tableData" max-height="47vh" highlight-current-row @current-change="handleCurrentRow">
          <el-table-column prop="affectedModel" label="型号" min-width="150" align="center" />
          <el-table-column prop="sumCount" label="风险数量" min-width="150" align="center" />
          <el-table-column prop="lowCount" label="风险等级(低)" min-width="150" align="center" />
          <el-table-column prop="mediumCount" label="风险等级(中)" min-width="150" align="center" />
          <el-table-column prop="highCount" label="风险等级(高)" min-width="150" align="center" />
          <el-table-column prop="riskIndex" label="风险指数" min-width="150" align="center" />
          <el-table-column label="操作" min-width="150" align="center">
            <template #default="">
              <span class="pointer dis-flex align-items flex-x-center" @click="getModelDetail">
                <img src="/images/table_operation_view.png" alt="" class="mar_r_10 operation-view-icon" />
                查看风险
              </span>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination dis-flex flex-x-center mar_v_5">
          <el-pagination :current-page="listQuery.pageIndex" :page-sizes="[10, 20, 50, 100]" small :page-size="listQuery.pageSize" layout="total, prev,pager, next, sizes" :total="total" @size-change="handleSizeChange" @current-change="handleCurrentChange"></el-pagination>
        </div>
      </div>
    </div>
    <div class="zh-card">
      <div class="zh-card-header dis-flex flex-x-center p-r">
        <p>{{ affectedModel ? affectedModel + '的风险清单明细' : '未选择型号' }}</p>
      </div>
      <div class="zh-card-body">
        <el-form :model="modelListQuery" label-width="120px" class="pad_15">
          <el-row>
            <el-col :span="5">
              <el-form-item label="解决牵头单位"> <el-input v-model="modelListQuery.riskLeadingResolution" clearable /> </el-form-item
            ></el-col>
            <el-col :span="5">
              <el-form-item label="填报单位"> <el-input v-model="modelListQuery.group" clearable /> </el-form-item
            ></el-col>
            <el-col :span="5">
              <el-form-item label="解决状态">
                <el-select v-model="modelListQuery.isResolve" clearable placeholder="请选择" class="width_100">
                  <el-option v-for="item in resolveStatusMap" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="风险解决年度">
                <el-row class="width_100">
                  <el-col :span="10">
                    <el-date-picker v-model="modelListQuery.startTime" type="year" placeholder="选择年份" format="YYYY" value-format="YYYY"></el-date-picker>
                  </el-col>
                  <el-col :span="2"> <div class="mar_h_10 text_align_c">~</div></el-col>
                  <el-col :span="10"> <el-date-picker v-model="modelListQuery.endTime" type="year" placeholder="选择年份" format="YYYY" value-format="YYYY"></el-date-picker></el-col>
                </el-row> </el-form-item
            ></el-col>
          </el-row>
          <el-row class="mar_t_10">
            <el-col :span="5">
              <el-form-item label="风险等级">
                <el-select v-model="modelListQuery.riskLevel" clearable placeholder="请选择" multiple class="width_100"> <el-option v-for="item in riskLevelList" :key="item.value" :label="item.label" :value="item.value" /> </el-select> </el-form-item
            ></el-col>
            <el-col :span="7">
              <el-form-item label="性质">
                <el-select v-model="modelListQuery.nature" clearable placeholder="请选择" multiple class="width_100"> <el-option v-for="item in riskReasons" :key="item" :label="item" :value="item" /> </el-select> </el-form-item
            ></el-col>
            <el-col :span="2">
              <el-button class="mar_l_30 f-7 pointer" @click="getModelDetail">查询</el-button>
            </el-col>
          </el-row>
        </el-form>
        <el-table :data="modelTableData" max-height="47vh" highlight-current-row
          ><el-table-column prop="id" label="编号" min-width="80" align="center" />
          <el-table-column prop="affectedModel" label="涉及型号" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="causeOfRisk" label="产生原因" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="nature" label="性质" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="riskLevel" label="风险等级" min-width="100" align="center" show-overflow-tooltip />
          <el-table-column prop="riskLeadingResolution" label="解决牵头单位" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column label="解决年度" min-width="150" align="center" show-overflow-tooltip>
            <template #default="{row}">
              {{ dayjs(row.resolveRiskYear).year() }}
            </template>
          </el-table-column>
          <el-table-column label="解决状态" min-width="100" align="center" show-overflow-tooltip>
            <template #default="{row}">
              <span :style="{color: getResolveStatus(row.isResolve).color}">{{ getResolveStatus(row.isResolve).label }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" min-width="150" align="center">
            <template #default="{row}">
              <span class="pointer dis-flex align-items flex-x-center" @click="getRiskDetail(row)">
                <img src="/images/table_operation_view.png" alt="" class="mar_r_10 operation-view-icon" />
                查看风险详情
              </span>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination dis-flex flex-x-center mar_v_5">
          <el-pagination :current-page="modelListQuery.pageIndex" :page-sizes="[10, 20, 50, 100]" small :page-size="modelListQuery.pageSize" layout="total, prev,pager, next, sizes" :total="modelTotal" @size-change="modelHandleSizeChange" @current-change="modelHandleCurrentChange"></el-pagination>
        </div>
      </div>
    </div>
    <riskDetailPanel :data="riskDetail"></riskDetailPanel>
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
}
</style>
