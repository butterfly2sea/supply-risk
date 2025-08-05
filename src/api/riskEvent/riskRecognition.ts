/*
 * @Author: liukun
 * @Date: 2023-12-18 17:22:18
 * @LastEditors: liukun
 * @LastEditTime: 2024-01-10 16:08:09
 * @FilePath: \zh-supply-risk-assess\src\api\riskEvent\riskRecognition.ts
 * @Description
 *
 */
import http from '@/utils/http';
// 获取风险事件列表
export const getRiskEventListApi = (params: object | undefined) => {
  return http.get(`/api/v1/risk-event`, params);
};
// 创建风险事件
export const createRiskEventApi = (params: object | undefined) => {
  return http.post(`/api/v1/risk-event`, params);
};
// 删除风险事件
export const deleteRiskEventApi = (params: object | undefined) => {
  return http.delete(`/api/v1/risk-event`, params);
};
// 风险事件解析
export const parseRiskEventApi = (id: number) => {
  return http.get(`/api/v1/risk-event/parse/${id}`);
};
// 风险事件详情
export const getRiskEventApi = (id: number) => {
  return http.get(`/api/v1/risk-event/${id}`);
};
// 风险事件编辑
export const updateRiskEventApi = (id: number, params: object | undefined) => {
  return http.put(`/api/v1/risk-event/${id}`, params);
};

// 获取识别到的风险列表
export const getRecognitionRiskApi = (params: object | undefined) => {
  return http.get(`/api/v1/risk-event/identify`, params);
};

// 获取跟事件关联的风险列表
export const getSaveRecognitionRiskApi = (params: object | undefined) => {
  return http.get(`/api/v1/risk-identify-result`, params);
};
// 批量创建事件识别出来的风险
export const createRecognitionRiskApi = (params: object | undefined) => {
  return http.post(`/api/v1/risk-identify-result/batchSize`, params);
};
