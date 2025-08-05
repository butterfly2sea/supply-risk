<!--
 * @Author: liukun
 * @Date: 2023-12-15 10:15:55
 * @LastEditors: liukun
 * @LastEditTime: 2024-02-28 16:33:47
 * @FilePath: \zh-supply-risk-assess\src\components\riskInventory\inventoryManage.vue
-->
<script setup lang="ts">
import {ref, onMounted} from 'vue';
import {ElMessage, UploadFile, ElMessageBox} from 'element-plus';
import dayjs from 'dayjs';
import _ from 'lodash';
import {getRiskListApi, createRiskApi, deleteRiskApi, exportRisksApi, exportRiskTemplateApi, importRisksApi, getRiskApi, updateRiskApi} from '@/api/riskInventory/inventory';
import {downloadXlsx} from '@/utils/downloadXlsx';
import {riskType, listQueryType} from '@/types/index';
import {filterEmptyQuery} from '@/utils/dataProcess';
const riskReasons = riskReasonList;
onMounted(() => {
  getList();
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
const dialogVisible = ref(false);
const listQuery = ref<listQueryType>({pageIndex: 1, pageSize: 15, ..._.cloneDeep(defaultInventoryForm)}); // 查询信息
const riskId = ref<number>(0); // 风险id
const riskForm = ref<riskType>(_.cloneDeep(defaultInventoryForm)); // 风险信息
const tableData = ref([]); // 风险列表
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
const total = ref(0);
// 打开新增窗口
const openCreate = () => {
  riskId.value = 0;
  dialogVisible.value = true;
  riskForm.value = _.cloneDeep(defaultInventoryForm);
};
// 重置筛选条件
const resetGetList = () => {
  listQuery.value = {pageIndex: 1, pageSize: 15, ..._.cloneDeep(defaultInventoryForm)};
  getList();
};
// 导出风险清单
const exportInventory = async () => {
  const params = _.cloneDeep(filterEmptyQuery(listQuery.value));
  if (params?.riskLevel) params.riskLevel = (params.riskLevel as unknown as string[]).join();
  if (params?.nature) params.nature = (params.nature as unknown as string[]).join();
  const res = await exportRisksApi(params);
  downloadXlsx({data: res, name: 'data.xlsx'});
};
const operateList = [
  {id: 1, label: '添加', icon: 'add_icon', event: openCreate},
  {id: 2, label: '重置筛选条件', icon: 'reset_icon', event: resetGetList},
  {id: 3, label: '导出风险清单', icon: 'export_icon', event: exportInventory},
];
// 获取列表
const getList = async () => {
  const params = _.cloneDeep(filterEmptyQuery(listQuery.value));
  if (params?.riskLevel) params.riskLevel = (params.riskLevel as unknown as string[]).join();
  if (params?.nature) params.nature = (params.nature as unknown as string[]).join();
  const res = await getRiskListApi(params);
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
// 导出风险清单模板
const exportInventoryTemplate = async () => {
  const res = await exportRiskTemplateApi();
  downloadXlsx({data: res, name: 'template.xlsx'});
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
// 确认新增/编辑清单
const confim = async () => {
  if (riskId.value) {
    // 如果是已解决, 必须输入解决时间
    // TODO: 后期可能会让上传解决证明文件, 暂时先不处理
    if (riskForm.value.isResolve === 2 && !riskForm.value.resolveTime) return ElMessage.warning(`请选择解决时间`);
    // 如果是无法解决, 必须输入无法解决原因
    if (riskForm.value.isResolve === 3 && !riskForm.value.unableResolveCause) return ElMessage.warning(`请输入无法解决的原因`);
    await updateRiskApi(riskId.value, riskForm.value);
  } else await createRiskApi(riskForm.value);
  ElMessage.success(`${riskId.value ? '修改' : '添加'}成功`);
  dialogVisible.value = false;
  getList();
};
// 删除清单
const deleteInventory = async (id: number) => {
  ElMessageBox.confirm('删除后不可恢复, 确认吗?', 'Warning', {
    type: 'warning',
  }).then(async () => {
    await deleteRiskApi({ids: [id]});
    ElMessage.success('删除成功');
    getList();
  });
};
// 导入风险清单
const handleFileChange = async (uploadFile: UploadFile) => {
  const data = new FormData();
  data.append('fileContent', uploadFile.raw!);
  await importRisksApi(data);
  ElMessage.success('导入成功');
  getList();
};
// 选择解决状态事件回调
const handleResolveStatus = (status: string) => {
  riskForm.value.resolveTime = status === '1' ? dayjs().format('YYYY-MM-DD HH:mm:ss') : '';
};
const getResolveStatus = (status: number) => {
  return resolveStatusMap.find(i => i.value === status)!;
};
</script>
<template>
  <div class="mainBox pad_r_10">
    <!-- 导入导出 -->
    <div class="dis-flex f-7 header font_w_600">
      <div class="item mar_r_10 dis-flex align-items pointer f-8" @click="exportInventoryTemplate">
        <img src="/images/export_icon.png" alt="" class="mar_r_5" />
        <span>导出风险清单模板</span>
      </div>
      <el-upload class="item dis-flex align-items pointer f-8" accept=".xlsx" :limit="1" :show-file-list="false" :auto-upload="false" :on-change="handleFileChange">
        <div class="dis-flex align-items">
          <img src="/images/export_icon.png" alt="" class="mar_r_5" />
          <span>导入风险清单</span>
        </div>
      </el-upload>
    </div>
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
        <el-table :data="tableData" height="59vh" highlight-current-row>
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
          <el-table-column label="操作" min-width="250" align="center">
            <template #default="{row}">
              <div class="dis-flex flex-x-center">
                <span class="mar_r_30 pointer dis-flex align-items" @click="getRiskDetail(row.id)">
                  <img src="/images/table_operation_edit.png" alt="" class="mar_r_10 operation-edit-icon" />
                  编辑/查看风险详情
                </span>
                <span class="dis-flex align-items pointer" @click="deleteInventory(row.id)">
                  <img src="/images/table_operation_delete.png" alt="" class="mar_r_10 operation-delete-icon" />
                  删除
                </span>
              </div>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination dis-flex flex-x-center mar_v_10">
          <el-pagination :current-page="listQuery.pageIndex" :page-sizes="[15, 30, 50, 100]" small :page-size="listQuery.pageSize" layout="total, prev,pager, next, sizes" :total="total" @size-change="handleSizeChange" @current-change="handleCurrentChange"></el-pagination>
        </div>
      </div>
    </div>
    <!-- 编辑/新增风险 -->
    <el-dialog v-model="dialogVisible" :title="riskId ? '编辑风险条目信息' : '新增风险条目信息'" width="55%" draggable :show-close="false">
      <el-form :model="riskForm" label-width="170px">
        <el-row class="mar_b_10">
          <el-col :span="12">
            <el-form-item label="风险点"> <el-input v-model="riskForm.riskPoint" clearable /> </el-form-item
          ></el-col>
          <el-col :span="12">
            <el-form-item label="涉及型号"> <el-input v-model="riskForm.affectedModel" clearable /> </el-form-item
          ></el-col>
        </el-row>
        <el-row class="mar_b_10">
          <el-col :span="12">
            <el-form-item label="风险等级">
              <el-select v-model="riskForm.riskLevel" class="width_100" clearable placeholder="请选择"> <el-option v-for="item in riskLevelList" :key="item.value" :label="item.label" :value="item.value" /> </el-select></el-form-item
          ></el-col>
          <el-col :span="12">
            <!-- 多行文本 -->
            <el-form-item label="性质">
              <el-select v-model="riskForm.nature" class="width_100" clearable placeholder="请选择"> <el-option v-for="item in riskReasons" :key="item" :label="item" :value="item" /> </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- <el-row class="mar_b_10">
          <el-col :span="12">
            <el-form-item label="风险预计解决时长"> <el-input v-model.number="riskForm.resolveRiskTime" clearable /> </el-form-item
          ></el-col>
          <el-col :span="12">
            <el-form-item label="型号领域"> <el-input v-model="riskForm.modelField" clearable /> </el-form-item>
          </el-col>
        </el-row> -->
        <el-row class="mar_b_10">
          <el-col :span="12">
            <el-form-item label="解决牵头单位"> <el-input v-model="riskForm.riskLeadingResolution" clearable /> </el-form-item
          ></el-col>
          <el-col :span="12">
            <el-form-item label="填报单位">
              <el-input v-model="riskForm.group" clearable />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row class="mar_b_10">
          <el-col :span="12">
            <el-form-item label="风险解决年度">
              <el-date-picker v-model="riskForm.resolveRiskYear" type="year" placeholder="选择年份" format="YYYY" value-format="YYYY"></el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row v-if="riskId" class="mar_b_10">
          <el-col :span="12">
            <el-form-item label="解决状态">
              <el-select v-model="riskForm.isResolve" clearable placeholder="请选择" class="width_100" @change="handleResolveStatus">
                <el-option v-for="item in resolveStatusMap.filter(i => i.value)" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col v-if="riskForm.isResolve === 2" :span="12">
            <el-form-item label="解决时间">
              <el-date-picker v-model="riskForm.resolveTime" :disabled="riskForm.isResolve !== 2" type="datetime" placeholder="选择时间" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss"></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col v-if="riskForm.isResolve === 3" :span="12">
            <el-form-item label="无法解决原因"> <el-input v-model="riskForm.unableResolveCause" type="textarea" :autosize="{minRows: 2, maxRows: 4}" clearable /> </el-form-item
          ></el-col>
        </el-row>
        <el-row class="mar_b_10">
          <el-col :span="12">
            <el-form-item label="风险产生原因"> <el-input v-model="riskForm.riskImpact" type="textarea" :autosize="{minRows: 2, maxRows: 4}" clearable /> </el-form-item
          ></el-col>
          <el-col :span="12"
            ><el-form-item label="风险产生影响"> <el-input v-model="riskForm.causeOfRisk" type="textarea" :autosize="{minRows: 2, maxRows: 4}" clearable /> </el-form-item>
          </el-col>
        </el-row>
        <el-row class="mar_b_10">
          <!-- <el-col :span="12">
            <el-form-item label="风险解决相关依据"> <el-input v-model="riskForm.riskResolutionBasis" type="textarea" :autosize="{minRows: 2, maxRows: 4}" clearable /> </el-form-item
          ></el-col> -->
        </el-row>
        <el-row class="mar_b_10">
          <el-col :span="12">
            <el-form-item label="资源需求"> <el-input v-model="riskForm.resource" type="textarea" :autosize="{minRows: 2, maxRows: 4}" clearable /> </el-form-item
          ></el-col>
          <el-col :span="12">
            <el-form-item label="应对措施和解决方案"> <el-input v-model="riskForm.riskSolutions" type="textarea" :autosize="{minRows: 2, maxRows: 4}" clearable /> </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <div class="dialog-footer dis-flex flex-x-center pad_v_20">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="confim"> 保 存 </el-button>
      </div>
    </el-dialog>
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
