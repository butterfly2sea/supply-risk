<script setup lang="ts">
import {ref, watch} from 'vue';
const dialogVisible = ref(false);
const props = defineProps({
  data: {
    type: Object,
    required: true,
  },
});
watch(
  () => props.data,
  () => {
    dialogVisible.value = true;
  },
  {deep: true}
);
const resolveStatus = [
  {key: 1, value: '未解决', label: '', color: '#e6a23c', dataKey: ''},
  {key: 2, value: '已解决', label: '解决时间', color: '#67c23a', dataKey: 'resolveTime'},
  {key: 3, value: '无法解决', label: '无法解决原因', color: '#f56c6c', dataKey: 'unableResolveCause'},
];
const getStatus = (value: number) => {
  return resolveStatus.find(i => value === i.key);
};
</script>
<template>
  <el-dialog v-model="dialogVisible" title="风险详细信息" width="50%" draggable :show-close="false">
    <el-descriptions title="" :column="2" border class="pad_20">
      <el-descriptions-item label="风险点" width="25%">{{ props.data.riskPoint }}</el-descriptions-item>
      <el-descriptions-item label="涉及型号" width="25%">{{ props.data.affectedModel }}</el-descriptions-item>
      <el-descriptions-item label="风险等级" width="25%">{{ props.data.riskLevel }}</el-descriptions-item>
      <el-descriptions-item label="性质" width="25%">{{ props.data.nature }} </el-descriptions-item>
      <el-descriptions-item label="解决牵头单位">{{ props.data.riskLeadingResolution }} </el-descriptions-item>
      <el-descriptions-item label="填报单位">{{ props.data.group }} </el-descriptions-item>
      <el-descriptions-item label="解决状态"
        ><span :style="{color: getStatus(props.data.isResolve).color}">{{ getStatus(props.data.isResolve).value }}</span>
      </el-descriptions-item>
      <el-descriptions-item :label="getStatus(props.data.isResolve).label">{{ props.data[getStatus(props.data.isResolve).dataKey] }} </el-descriptions-item>
      <el-descriptions-item label="风险产生原因">{{ props.data.riskImpact }} </el-descriptions-item>
      <el-descriptions-item label="风险产生影响">{{ props.data.causeOfRisk }} </el-descriptions-item>
      <el-descriptions-item label="风险解决年度">{{ props.data.resolveRiskYear.split('-')[0] }} </el-descriptions-item>
      <!-- <el-descriptions-item label="风险解决相关依据">{{ props.data.riskResolutionBasis }} </el-descriptions-item> -->
      <el-descriptions-item label="资源需求">{{ props.data.resource }} </el-descriptions-item>
      <el-descriptions-item label="应对措施和解决方案">{{ props.data.riskSolutions }} </el-descriptions-item>
    </el-descriptions>
  </el-dialog>
</template>
