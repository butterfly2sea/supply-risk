<!--
 * @Author: liukun
 * @Date: 2023-12-15 10:15:55
 * @LastEditors: liukun
 * @LastEditTime: 2024-02-28 16:09:01
 * @FilePath: \zh-supply-risk-assess\src\components\comprehensive\inventoryAnalyse\indexPage.vue
-->
<script setup lang="ts">
import {ref, onMounted, defineAsyncComponent} from 'vue';
import dayjs from 'dayjs';
import _ from 'lodash';
import {getRiskStatisticsApi, getRiksPreDataApi, getRiksLineDataApi} from '@/api/comprehensive/inventoryAnalyse';
import {getRiskApi} from '@/api/riskInventory/inventory';
import {getListApi as getStatisticsList} from '@/api/riskInventory/evaluate';
import {riskType, listQueryType} from '@/types/index';
import {filterEmptyQuery, resetBusValue} from '@/utils/dataProcess';
import bus from '@/utils/bus';
const chart = defineAsyncComponent(() => import('@/components/chart/allChart.vue'));
import charts from '@/components/comprehensive/inventoryAnalyse/inventoryAnalyseChart.vue';
import riskDetailPanel from '@/components/riskDetailPanel.vue';
const riskReasons = riskReasonList;
type statisticsProportionType = {
  label: string;
  count: number;
  proportion: number;
};
type tabListQueryType = {
  [key: string]: string | number | undefined;
  pageIndex: number;
  pageSize: number;
  affectedModel?: string;
  riskLeadingResolution?: string;
  group?: string;
};
type tabFilterTableDataType = {
  [key: string]: string | number | undefined;
  resolvedCount: number;
  riskIndex: number;
  sumCount: number;
  unresolvedCount: number;
  affectedModel?: string;
  riskLeadingResolution?: string;
  group?: string;
};
onMounted(() => {
  resetBusValue(bus);
  getList();
  getTabFilterData(currentTab.value.id);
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
const defaultTabListQuery: tabListQueryType = {
  pageIndex: 1,
  pageSize: 10,
  affectedModel: '',
  riskLeadingResolution: '',
  group: '',
};
const dialogVisible = ref(false);
const preDialogVisible = ref(false);
const listQuery = ref<listQueryType>({pageIndex: 1, pageSize: 10, ..._.cloneDeep(defaultInventoryForm)}); // 查询信息
const tabListQuery = ref(_.cloneDeep(defaultTabListQuery));
const riskId = ref<number>(0); // 风险id
const riskForm = ref<riskType>(_.cloneDeep(defaultInventoryForm)); // 风险信息
const tableData = ref<riskType[]>([]); // 风险列表
const tabFilterTableData = ref<tabFilterTableDataType[]>([]);
const tabFilterTotal = ref(0);
// 风险统计结果 统计项
const statisticalItem = [
  {id: 1, label: '型号', d_bg: 'd_tab_left_bg', s_bg: 's_tab_left_bg', key: 'affectedModel'},
  {id: 2, label: '涉及单位', d_bg: 'd_tab_center_bg', s_bg: 's_tab_center_bg', key: 'riskLeadingResolution'},
  {id: 3, label: '填报单位', d_bg: 'd_tab_right_bg', s_bg: 's_tab_right_bg', key: 'group'},
];
const currentTab = ref(statisticalItem[0]);
// 风险性质分布饼图
const categoryOption = ref({
  title: {
    text: '风险性质分布',
    left: 'center',
    textStyle: {
      color: '#fff',
      fontSize: '20',
    },
  },
  tooltip: {
    trigger: 'item',
    textStyle: {
      fontSize: '16',
    },
  },
  legend: {
    orient: 'vertical',
    left: 'left',
    textStyle: {
      color: '#fff',
      fontSize: '16',
    },
  },
  series: [
    {
      type: 'pie',
      radius: '50%',
      data: [
        {value: 1048, name: 'Search Engine'},
        {value: 735, name: 'Direct'},
        {value: 580, name: 'Email'},
        {value: 484, name: 'Union Ads'},
        {value: 300, name: 'Video Ads'},
      ],

      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)',
        },
      },
      label: {
        fontSize: '16',
      },
    },
  ],
});
// 风险等级分布饼图
const levelOption = ref({
  title: {
    text: '风险等级分布',
    left: 'center',
    textStyle: {
      color: '#fff',
      fontSize: '20',
    },
  },
  tooltip: {
    trigger: 'item',
    textStyle: {
      fontSize: '16',
    },
  },
  legend: {
    orient: 'vertical',
    left: 'left',
    textStyle: {
      color: '#fff',
      fontSize: '16',
    },
  },
  series: [
    {
      type: 'pie',
      radius: '50%',
      data: [
        {value: 1048, name: 'Search Engine'},
        {value: 735, name: 'Direct'},
        {value: 580, name: 'Email'},
        {value: 484, name: 'Union Ads'},
        {value: 300, name: 'Video Ads'},
      ],

      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)',
        },
      },
      label: {
        fontSize: '16',
      },
    },
  ],
});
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
// 统计占比
const statisticsProportion = ref<statisticsProportionType[]>([
  {label: '已解决', count: 0, proportion: 0},
  {label: '待解决', count: 0, proportion: 0},
]);
const total = ref(0);
// 重置筛选条件
const resetGetList = () => {
  listQuery.value = {pageIndex: 1, pageSize: 10, ..._.cloneDeep(defaultInventoryForm)};
  getList();
};
const operateList = [{id: 2, label: '重置筛选条件', icon: 'reset_icon', event: resetGetList}];

// 获取列表
const getList = async () => {
  const params = _.cloneDeep(filterEmptyQuery(listQuery.value));
  if (params?.riskLevel) params.riskLevel = (params.riskLevel as unknown as string[]).join();
  if (params?.nature) params.nature = (params.nature as unknown as string[]).join();
  const res = await getRiskStatisticsApi(params);
  tableData.value = res.data.list || [];
  total.value = res.data.count;
  statisticsProportion.value[0].count = res.data.resolvedCount;
  statisticsProportion.value[0].proportion = Number(res.data.resolvedPercent);
  statisticsProportion.value[1].count = res.data.unresolvedCount;
  statisticsProportion.value[1].proportion = Number(res.data.unresolvedPercent);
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
const handleTabSizeChange = (val: number) => {
  tabListQuery.value.pageIndex = 1;
  tabListQuery.value.pageSize = val;
  getTabFilterData(currentTab.value.id);
};
const handleTabCurrentChange = (val: number) => {
  tabListQuery.value.pageIndex = val;
  getTabFilterData(currentTab.value.id);
};
// 获取清单
const getRiskDetail = async (id: number) => {
  riskId.value = id;
  const res = await getRiskApi(id);
  Object.keys(riskForm.value).forEach(i => {
    riskForm.value[i] = res.data[i];
  });
  dialogVisible.value = true;
};
const selectTab = (id: number) => {
  if (id === currentTab.value.id) return;
  getTabFilterData(id);
};
// 获取风险统计筛选结果
const getTabFilterData = async (id: number) => {
  currentTab.value = statisticalItem.find(i => i.id === id)!;
  for (const item of Object.keys(tabListQuery.value)) {
    if (['pageIndex', 'pageSize'].includes(item)) continue;
    if (item === currentTab.value.key) continue;
    tabListQuery.value[item] = '';
  }
  const params = _.cloneDeep(filterEmptyQuery(tabListQuery.value));
  params.fields = currentTab.value.key;
  const res = await getStatisticsList(params);
  tabFilterTableData.value = res.data?.list || [];
  tabFilterTotal.value = res.data.count;
  const keys = ['sumCount', 'resolvedCount', 'unresolvedCount', 'riskIndex'];
  const list = _.cloneDeep(tabFilterTableData.value);
  sendParData(keys, list);
  sendLineData(keys, list);
};
// 发送饼图数据
const sendParData = async (keys: string[], list: tabFilterTableDataType[]) => {
  keys.forEach(i => {
    bus.emit('getBarData', {key: i, list, currentKey: currentTab.value.key});
  });
};
// 发送折线图数据
const sendLineData = async (keys: string[], list: tabFilterTableDataType[]) => {
  const lineParams: {
    [key: string]: string;
  } = {fields: currentTab.value.key};
  const nameList = list.map(i => i[currentTab.value.key]);
  const name = tabListQuery.value[currentTab.value.key] || nameList.join(',');
  lineParams[currentTab.value.key] = name as string;
  const lineRes = await getRiksLineDataApi(lineParams);
  keys.forEach(i => {
    bus.emit('getLineData', {key: i, list: lineRes.data || {}, nameList});
  });
};
// 获取统计结果饼图分布数据
const getRiksPreData = (row: tabFilterTableDataType) => {
  const types = [
    {type: 1, option: categoryOption.value},
    {type: 2, option: levelOption.value},
  ];
  types.forEach(async item => {
    const params = {fields: currentTab.value.key, value: row[currentTab.value.key], type: item.type};
    const res = await getRiksPreDataApi(params);
    item.option.series[0].data = res.data;
  });
  preDialogVisible.value = true;
};
const getResolveStatus = (status: number) => {
  return resolveStatusMap.find(i => i.value === status)!;
};
</script>
<template>
  <div class="mainBox height_100 pad_r_10 overflow_auto">
    <!-- 风险提醒 -->
    <div class="zh-card">
      <div class="zh-card-header dis-flex flex-x-center p-r">
        <p>风险清单列表</p>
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
        <el-table :data="tableData" max-height="46vh" highlight-current-row>
          <el-table-column prop="id" label="编号" min-width="80" align="center" />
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
          <el-table-column prop="isResolve" label="解决状态" min-width="100" align="center" show-overflow-tooltip>
            <template #default="{row}">
              <span :style="{color: getResolveStatus(row.isResolve).color}">{{ getResolveStatus(row.isResolve).label }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" min-width="150" align="center">
            <template #default="{row}">
              <span class="pointer dis-flex align-items flex-x-center" @click="getRiskDetail(row.id)">
                <img src="/images/table_operation_view.png" alt="" class="mar_r_10 operation-view-icon" />
                查看详情
              </span>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination dis-flex flex-x-center mar_v_10">
          <el-pagination :current-page="listQuery.pageIndex" :page-sizes="[10, 20, 50, 100]" small :page-size="listQuery.pageSize" layout="total, prev,pager, next, sizes" :total="total" @size-change="handleSizeChange" @current-change="handleCurrentChange"></el-pagination>
        </div>
      </div>
    </div>
    <!-- 风险清单统计 -->
    <div class="zh-card risk-inventory-statistics">
      <div class="zh-card-header dis-flex flex-x-center p-r">
        <p>风险清单统计</p>
      </div>
      <div class="zh-card-body">
        <div class="dis-flex flex-x-between align-items height_100">
          <div class="statistics-item sum-count dis-flex align-items flex-x-between">
            <p class="label text_align_c font_w_600 col_7cecff">风险清单总数</p>
            <div class="value p-r">
              <span class="p-a f-14">{{ total }}</span>
              <img src="/images/comprehensive/inventoryAnalyse/sumCount_bg.png" alt="" />
            </div>
          </div>
          <div v-for="item in statisticsProportion" :key="item.label" class="statistics-item proportion-box dis-flex align-items">
            <div class="left dis-flex flex-dir-column align-items">
              <div class="fake">
                <svg width="100%" height="100%">
                  <defs>
                    <linearGradient id="write" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stop-opacity="0.8"></stop>
                      <stop offset="100%" stop-opacity="1"></stop>
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              <el-progress type="circle" class="dis-flex" :percentage="item.proportion" :width="90" :stroke-width="10" color="#21aee4" stroke-linecap="square">
                <template #default="{percentage}">
                  <span class="f-8 col_7cecff">{{ percentage }}%</span>
                </template>
              </el-progress>
              <div class="p-r mar_t_10 proportion">
                <span class="p-a proportion-text f-8">占比</span>
                <img src="/images/comprehensive/inventoryAnalyse/proportion_bottom_bg.png" alt="" />
              </div>
            </div>
            <img src="/images/comprehensive/inventoryAnalyse/divider.png" alt="" class="center" />
            <div class="right">
              <p class="label f-11 font_w_600 pad_l_5 mar_b_10">{{ item.label }}</p>
              <p class="value col_7cecff">{{ item.count }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 风险统计结果 -->
    <div class="zh-card risk-statistics-data">
      <div class="zh-card-header dis-flex flex-x-center p-r">
        <p>风险统计结果</p>
        <ul class="pad_r_20 dis-flex tab-list f-8 p-a text_align_c">
          <li v-for="item in statisticalItem" :key="item.id" :style="{background: `url(/images/comprehensive/inventoryAnalyse/${currentTab.id === item.id ? item.s_bg : item.d_bg}.png) no-repeat 0 0 / 100% 100%`}" class="pointer" @click="selectTab(item.id)">
            {{ item.label }}
          </li>
        </ul>
      </div>
      <div class="zh-card-body">
        <el-form :model="tabListQuery" label-width="120px" class="pad_b_10 pad_l_20 pad_r_20 pad_t_10">
          <el-row>
            <el-col :span="4">
              <el-form-item :label="currentTab.label"> <el-input v-model="tabListQuery[currentTab.key]" clearable /> </el-form-item
            ></el-col>
            <el-col :span="2">
              <el-button class="mar_l_30 f-7 pointer" @click="getTabFilterData(currentTab.id)">查询</el-button>
            </el-col>
          </el-row>
        </el-form>
        <el-table :data="tabFilterTableData" max-height="44vh" highlight-current-row>
          <!-- <el-table-column prop="id" label="编号" min-width="80" align="center" /> -->
          <el-table-column prop="affectedModel" min-width="150" align="center" show-overflow-tooltip>
            <template #header>
              <span>{{ currentTab.label }}</span>
            </template>
            <template #default="{row}">
              <span>{{ row[currentTab.key] }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="sumCount" label="风险数量" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="resolvedCount" label="已解决数量" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="unresolvedCount" label="待解决数量" min-width="100" align="center" show-overflow-tooltip />
          <el-table-column prop="riskIndex" label="风险指数" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column label="操作" min-width="150" align="center">
            <template #default="{row}">
              <span class="pointer dis-flex align-items flex-x-center" @click="getRiksPreData(row)">
                <img src="/images/table_operation_analyse.png" alt="" class="mar_r_10 operation-analyse-icon" />
                结构分析
              </span>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination dis-flex flex-x-center mar_v_10">
          <el-pagination :current-page="tabListQuery.pageIndex" :page-sizes="[10, 20]" small :page-size="tabListQuery.pageSize" layout="total, prev,pager, next, sizes" :total="tabFilterTotal" @size-change="handleTabSizeChange" @current-change="handleTabCurrentChange"></el-pagination>
        </div>
        <!-- 型号对比/涉及单位对比/填报单位对比 柱状图 -->
        <charts />
      </div>
    </div>
    <!-- 风险详情 -->
    <riskDetailPanel :data="riskForm"></riskDetailPanel>
    <!-- 统计结果饼图 -->
    <el-dialog v-model="preDialogVisible" title="分布详情" width="60%" draggable :show-close="false">
      <div class="dis-flex">
        <chart width="50%" height="50vh" :options="categoryOption" />
        <chart width="50%" height="50vh" :options="levelOption" />
      </div>
    </el-dialog>
  </div>
</template>
<style lang="less" scoped>
.risk-inventory-statistics {
  .zh-card-body {
    height: 25.125vh;
    padding: 0 2.083vw;
  }

  .statistics-item {
    box-sizing: border-box;
    width: 28.125vw;
    height: 16.7916vh;
    background: url('/images/comprehensive/inventoryAnalyse/item_bg.png') no-repeat 0 0 / 100% 100%;
  }

  .statistics-item.sum-count {
    padding: 0 5.208vw;

    .label {
      width: 7.813vw;
      height: 4.479vh;
      font-size: 16px;
      line-height: 4.479vh;
      background: url('/images/comprehensive/inventoryAnalyse/risk_inventory_text_bg.png') no-repeat 0 0 / 100% 100%;
    }

    .value {
      display: inline-block;

      span {
        top: 19%;
        left: 50%;
        transform: translateX(-50%);
      }
    }
  }

  .statistics-item.proportion-box {
    padding: 0 1.302vw 0 2.604vw;

    .left {
      .proportion {
        display: inline-block;

        .proportion-text {
          top: -30%;
          left: 50%;
          transform: translateX(-50%);
        }
      }

      .fake {
        width: 0;
        height: 0;

        stop:nth-child(1) {
          stop-color: #35f1fe;
        }

        stop:nth-child(2) {
          stop-color: #1b99db;
        }
      }

      :deep(.el-progress-circle) {
        svg > path:nth-child(2) {
          /* stylelint-disable-next-line function-url-quotes */
          stroke: url(#write); // #write 此处的id就是定义的svg标签id 做替换即可
        }

        .el-progress-circle__track {
          stroke: #043244;
        }
      }
    }

    .center {
      margin: 0 2.865vw;
    }

    .right {
      .label {
        width: 11.979vw;
        height: 4vh;
        font-family: cursive;
        line-height: 4vh;
        background: url('/images/comprehensive/inventoryAnalyse/resolved_text_bg.png') no-repeat 0 0 / 100% 100%;
      }

      .value {
        font-size: 24px;
      }
    }
  }
}

.risk-statistics-data {
  .tab-list {
    top: 27%;
    right: 0;

    li {
      width: 5.729vw;
      height: 4.166vh;
      line-height: 4.166vh;
    }
  }
}

.col_7cecff {
  color: #7cecff;
}
</style>
