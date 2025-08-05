/*
 * @Author: liukun
 * @Date: 2024-01-10 10:31:24
 * @LastEditors: liukun
 * @LastEditTime: 2024-01-10 13:22:28
 * @FilePath: \zh-supply-risk-assess\src\api\riskEvent\riskEvaluate.ts
 * @Description:
 *
 */
import http from '@/utils/http';
// 获取评估结果
export const getEvaluteResultApi = (id: number, params: object | undefined) => {
  return http.get(`/api/v1/risk-event/evaluate/${id}`, params);
};
// 获取型号的风险明细
export const getRiskDetailApi = (params: object | undefined) => {
  return http.get(`/api/v1/evaluation-result`, params);
};
