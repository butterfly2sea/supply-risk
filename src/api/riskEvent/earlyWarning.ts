/*
 * @Author: liukun
 * @Date: 2023-12-18 17:22:18
 * @LastEditors: liukun
 * @LastEditTime: 2024-01-11 17:19:41
 * @FilePath: \zh-supply-risk-assess\src\api\riskEvent\earlyWarning.ts
 * @Description
 *
 */
import http from '@/utils/http';
// 获取分级数据
export const getGradingDataApi = () => {
  return http.get(`/api/v1/warning`);
};
// 保存
export const saveApi = (params: object | undefined) => {
  return http.post(`/api/v1/warning/batchSize`, params);
};
