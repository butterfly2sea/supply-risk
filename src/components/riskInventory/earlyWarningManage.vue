<!--
 * @Author: liukun
 * @Date: 2023-12-15 10:15:55
 * @LastEditors: liukun
 * @LastEditTime: 2024-03-07 14:57:25
 * @FilePath: \zh-supply-risk-assess\src\components\riskInventory\earlyWarningManage.vue
-->
<script setup lang="ts">
import {ref, onMounted, nextTick} from 'vue';
import _ from 'lodash';
import dayjs from 'dayjs';
import {ElInput, ElMessage} from 'element-plus';
import {getearlyWarningApi} from '@/api/riskInventory/earlyWarning';
import {getRiskListApi, updateRiskApi} from '@/api/riskInventory/inventory';
import {riskType, listQueryType} from '@/types/index';
import {filterEmptyQuery} from '@/utils/dataProcess';
const riskReasons = riskReasonList;
onMounted(() => {
  getList();
  getearlyWarning();
});
const defaultInventoryForm = {
  affectedModel: '',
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
};
const listQuery = ref<listQueryType>({pageIndex: 1, pageSize: 10, ..._.cloneDeep(defaultInventoryForm)}); // 查询信息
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
const riskId = ref(0);
const tableData = ref<riskType[]>([]); // 待处理风险列表
const total = ref(0);
const expireStatistics = ref([
  {label: '总共', value: 0, key: 'sumCount'},
  {label: '超期', value: 0, key: 'exceedCount'},
  {label: '今天到期', value: 0, key: 'dayCount'},
  {label: '7天到期', value: 0, key: 'weekCount'},
  {label: '30天到期', value: 0, key: 'monthCount'},
]);
const inputVisible = ref(false);
const inputValue = ref('');
const InputRef = ref<InstanceType<typeof ElInput>>();
// 重置筛选条件
const resetGetList = () => {
  listQuery.value = Object.assign(defaultInventoryForm, {pageIndex: 1, pageSize: 10});
  getList();
};
const operateList = [{id: 1, label: '重置筛选条件', icon: 'reset_icon', event: resetGetList}];
// 获取列表
const getList = async () => {
  const params = filterEmptyQuery(listQuery.value);
  if (params?.riskLevel) params.riskLevel = (params.riskLevel as unknown as string[]).join();
  const res = await getRiskListApi(params);
  res.data?.list.forEach((element: riskType) => {
    element.warningTimeList = element.warningTime ? (element.warningTime as string).split(',').sort((a, b) => Number(a) - Number(b)) : [];
  });
  tableData.value = res.data.list || [];
  total.value = res.data.count;
};
// 获取预警详情
const getearlyWarning = async () => {
  const res = await getearlyWarningApi();
  const keys = Object.keys(res.data);
  expireStatistics.value.forEach(item => {
    item.value = res.data[keys.find(i => i === item.key)!];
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
// 显示输入框
const showInput = (row: riskType) => {
  if (row.warningTimeList!.length >= 3) return ElMessage.warning('最多设置3条预警阈值');
  riskId.value = row.id as number;
  inputVisible.value = true;
  nextTick(() => {
    InputRef.value!.input!.focus();
  });
};
// 输入框确认事件
const handleInputConfirm = async (row: riskType) => {
  if (inputValue.value) {
    (row.warningTimeList as string[]).push(inputValue.value);
    row.warningTimeList = row.warningTimeList!.sort((a, b) => Number(a) - Number(b));
    await updateRiskApi(row.id as number, {warningTime: row.warningTimeList!.join()});
    ElMessage.success('添加成功');
  }
  inputVisible.value = false;
  inputValue.value = '';
};
// 删除tag
const handleClose = async (row: riskType, tag: string) => {
  (row.warningTimeList as string[]).splice((row.warningTimeList as string[]).indexOf(tag), 1);
  await updateRiskApi(row.id as number, {warningTime: row.warningTimeList!.join()});
};
const getResolveStatus = (status: number) => {
  return resolveStatusMap.find(i => i.value === status)!;
};
</script>
<template>
  <div class="mainBox pad_r_10 height_100 overflow_auto">
    <!-- 风险提醒 -->
    <div class="zh-card risk-remind-box">
      <div class="zh-card-header dis-flex flex-x-center p-r">
        <p>风险清单</p>
        <ul class="pad_r_20 dis-flex btn-list f-8 p-a">
          <li v-for="item in operateList" :key="item.id" class="mar_r_10 pointer dis-flex align-items" @click="item.event">
            <img :src="`/images/${item.icon}.png`" alt="" class="mar_r_5" />
            <span>{{ item.label }}</span>
          </li>
        </ul>
      </div>
      <div class="zh-card-body">
        <div class="f-7 col_666 pad_v_5">涉及型号、解决牵头单位、填报单位查询项目可通过逗号（，）分割进行联合查询</div>
        <el-form :model="listQuery" label-width="120px" class="pad_b_10 pad_l_20 pad_r_20">
          <el-row>
            <el-col :span="4">
              <el-form-item label="涉及型号"> <el-input v-model="listQuery.affectedModel" clearable /> </el-form-item
            ></el-col>
            <el-col :span="4">
              <el-form-item label="解决牵头单位"> <el-input v-model="listQuery.riskLeadingResolution" clearable /> </el-form-item
            ></el-col>
            <el-col :span="4">
              <el-form-item label="填报单位"> <el-input v-model="listQuery.group" clearable /> </el-form-item
            ></el-col>
            <el-col :span="4">
              <el-form-item label="解决状态">
                <el-select v-model="listQuery.isResolve" clearable placeholder="请选择" class="width_100">
                  <el-option v-for="item in resolveStatusMap" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="风险解决年度">
                <el-row class="width_100">
                  <el-col :span="10">
                    <el-date-picker v-model="listQuery.startTime" type="year" placeholder="选择年份" format="YYYY" value-format="YYYY"></el-date-picker>
                  </el-col>
                  <el-col :span="2"> <div class="mar_h_10 text_align_c">~</div></el-col>
                  <el-col :span="10"> <el-date-picker v-model="listQuery.endTime" type="year" placeholder="选择年份" format="YYYY" value-format="YYYY"></el-date-picker></el-col>
                </el-row> </el-form-item
            ></el-col>
          </el-row>
          <el-row class="mar_t_10">
            <el-col :span="5">
              <el-form-item label="风险等级">
                <el-select v-model="listQuery.riskLevel" clearable placeholder="请选择" multiple class="width_100"> <el-option v-for="item in riskLevelList" :key="item.value" :label="item.label" :value="item.value" /> </el-select> </el-form-item
            ></el-col>
            <el-col :span="7">
              <el-form-item label="性质">
                <el-select v-model="listQuery.nature" clearable placeholder="请选择" multiple class="width_100"> <el-option v-for="item in riskReasons" :key="item" :label="item" :value="item" /> </el-select> </el-form-item
            ></el-col>
            <el-col :span="2">
              <el-button class="mar_l_30 f-7 pointer" @click="getList">查询</el-button>
            </el-col>
          </el-row>
        </el-form>
        <el-table :data="tableData" height="56vh" highlight-current-row
          ><el-table-column prop="id" label="编号" min-width="80" align="center" /> ><el-table-column prop="createTime" label="风险上报时间" min-width="200" align="center" />
          <el-table-column prop="affectedModel" label="涉及型号" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="causeOfRisk" label="产生原因" min-width="200" align="center" show-overflow-tooltip />
          <el-table-column prop="nature" label="性质" min-width="100" align="center" show-overflow-tooltip />
          <el-table-column prop="riskLevel" label="风险等级" min-width="100" align="center" show-overflow-tooltip />
          <el-table-column prop="riskLeadingResolution" label="解决牵头单位" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="resolveRiskYear" label="解决年度" min-width="100" align="center" show-overflow-tooltip>
            <template #default="{row}">
              {{ dayjs(row.resolveRiskYear).year() }}
            </template>
          </el-table-column>
          <el-table-column prop="isResolve" label="解决状态" min-width="100" align="center" show-overflow-tooltip>
            <template #default="{row}">
              <span :style="{color: getResolveStatus(row.isResolve).color}">{{ getResolveStatus(row.isResolve).label }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="isResolve" label="预警时间（天）" min-width="200" align="center" show-overflow-tooltip>
            <template #default="{row}">
              <div class="dis-flex align-items flex-x-center">
                <el-tag v-for="item in row.warningTimeList" :key="item" round class="mar_r_5" effect="dark" closable size="large" @close="handleClose(row, item)">{{ item }}</el-tag>
                <el-input v-if="inputVisible && row.id === riskId" ref="InputRef" v-model="inputValue" :style="{width: '50px'}" size="small" @keyup.enter="handleInputConfirm(row)" @blur="handleInputConfirm(row)" />
                <img v-else src="/images/edit_icon.png" alt="" class="pointer edit_icon mar_l_5" @click="showInput(row)" />
              </div>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination dis-flex flex-x-center mar_v_5">
          <el-pagination :current-page="listQuery.pageIndex" :page-sizes="[10, 30, 50, 100]" small :page-size="listQuery.pageSize" layout="total, prev,pager, next, sizes" :total="total" @size-change="handleSizeChange" @current-change="handleCurrentChange"></el-pagination>
        </div>
      </div>
    </div>
    <div class="zh-card statistics-box">
      <div class="zh-card-header dis-flex flex-x-center p-r">
        <p>风险到期统计</p>
      </div>
      <div class="zh-card-body dis-flex flex-x-between">
        <div v-for="item in expireStatistics" :key="item.key" class="item dis-flex align-items flex-x-center">
          <div class="dis-flex flex-y-end">
            <div class="label mar_r_15 f-9">{{ item.label }}</div>
            <div class="value f-11">
              <span class="mar_r_5">{{ item.value }}</span>
              <span>个</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<style lang="less" scoped>
.statistics-box {
  .zh-card-body {
    padding: 20px 40px;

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

.edit_icon {
  width: 18px;
}
</style>
