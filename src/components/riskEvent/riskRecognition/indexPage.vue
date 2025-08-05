<!--
 * @Author: liukun
 * @Date: 2023-12-15 10:15:55
 * @LastEditors: liukun
 * @LastEditTime: 2024-02-29 10:30:12
 * @FilePath: \zh-supply-risk-assess\src\components\riskEvent\riskRecognition\indexPage.vue
-->
<script setup lang="ts">
import {ref, reactive, defineAsyncComponent} from 'vue';
import _ from 'lodash';
import {ElMessage, FormInstance} from 'element-plus';
import {parseRiskEventApi} from '@/api/riskEvent/riskRecognition';
const riskEventTable = defineAsyncComponent(() => import('@/components/riskEvent/riskRecognition/riskEventTable.vue'));
const recognitionRiskResultTable = defineAsyncComponent(() => import('@/components/riskEvent/riskRecognition/recognitionRiskResultTable.vue'));
type parseDataType = {
  [key: string]: string | number | null;
  id: number;
  area: string;
  product: string;
  supplier: string;
  riskDuration: number | null;
  riskProbability: number | null;
  capacityRatio: number | null;
};
// 解析结果
const defaultParseData: parseDataType = {
  id: 0,
  area: '',
  product: '',
  supplier: '',
  riskDuration: null,
  riskProbability: null,
  capacityRatio: null,
};
const parseDataRules = reactive({
  riskDuration: [
    {
      required: true,
      message: '请输入风险持续天数',
      trigger: 'change',
    },
  ],
  riskProbability: [
    {
      required: true,
      message: '请输入风险发生概率',
      trigger: 'change',
    },
  ],
  capacityRatio: [
    {
      required: true,
      message: '请输入产能降低比例',
      trigger: 'change',
    },
  ],
});
const parseData = ref(_.cloneDeep(defaultParseData)); // 解析结果
const parseLoading = ref(false);
const parseDataFormRef = ref<FormInstance>();
const recognitionRiskResultRef = ref();
const eventId = ref(0);
// 风险识别
const riskRecognition = async () => {
  if (!parseDataFormRef.value) return;
  if (!parseData.value.product && !parseData.value.supplier) return ElMessage.warning('请填写产品或供应商');
  await parseDataFormRef.value.validate(valid => {
    if (valid) {
      recognitionRiskResultRef.value?.proGetList(eventId.value, _.cloneDeep(parseData.value));
    }
  });
};
// 重置已有识别结果
const resetParseData = () => {
  parseData.value = _.cloneDeep(defaultParseData);
  recognitionRiskResultRef.value?.resetList();
};

const parseDataOperateList = [
  {id: 1, label: '重置已有识别结果', icon: 'reset_icon', event: resetParseData},
  {id: 2, label: '风险识别', icon: 'table_operation_parse', event: riskRecognition},
];
// 事件解析
const parseEvent = (id: number) => {
  if (parseLoading.value) return ElMessage.warning('正在解析中');
  eventId.value = id;
  parseLoading.value = true;
  parseRiskEventApi(id)
    .then((res: {data: {[x: string]: string | number | null}}) => {
      ElMessage.success('解析完成');
      Object.keys(defaultParseData).forEach(key => {
        parseData.value[key] = res.data[key];
      });
      parseData.value.id = id;
    })
    .finally(() => {
      parseLoading.value = false;
      recognitionRiskResultRef.value?.resetList();
    });
};
</script>
<template>
  <div class="mainBox pad_r_10 height_100 overflow_auto">
    <riskEventTable @parse-event="parseEvent"></riskEventTable>
    <div class="zh-card analysis-data-box">
      <div class="zh-card-header dis-flex flex-x-center p-r">
        <p>{{ parseData.id ? `事件编号${parseData.id}内容的` : '' }}解析结果</p>
        <ul class="pad_r_20 dis-flex btn-list f-8 p-a">
          <li v-for="item in parseDataOperateList" :key="item.id" class="mar_r_10 pointer dis-flex align-items" @click="item.event">
            <img :src="`/images/${item.icon}.png`" alt="" class="mar_r_5" />
            <span>{{ item.label }}</span>
          </li>
        </ul>
      </div>
      <div class="zh-card-body">
        <el-form ref="parseDataFormRef" v-loading="parseLoading" element-loading-text="解析中..." :model="parseData" label-width="150px" class="width_100 pad_30 border-box" :rules="parseDataRules">
          <el-row class="mar_b_20">
            <el-col :span="8">
              <el-form-item label="地区"> <el-input v-model="parseData.area" clearable /> </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="产品"> <el-input v-model="parseData.product" clearable /> </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="供应商"> <el-input v-model="parseData.supplier" clearable /> </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="8">
              <el-form-item label="风险持续天数" prop="riskDuration"> <el-input v-model.number="parseData.riskDuration" :min="0" clearable /> </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="风险发生概率(%)" prop="riskProbability"> <el-input v-model.number="parseData.riskProbability" :min="0" :max="100" clearable /> </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="产能降低比例(%)" prop="capacityRatio"> <el-input v-model.number="parseData.capacityRatio" :min="0" :max="100" clearable /> </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
    </div>
    <recognitionRiskResultTable ref="recognitionRiskResultRef"></recognitionRiskResultTable>
  </div>
</template>
