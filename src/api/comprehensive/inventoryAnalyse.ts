/*
 * @Author: liukun
 * @Date: 2023-12-22 14:35:48
 * @LastEditors: liukun
 * @LastEditTime: 2023-12-26 17:38:15
 * @FilePath: \zh-supply-risk-assess\src\api\comprehensive\inventoryAnalyse.ts
 * @Description:
 *
 */
import http from '@/utils/http';
// 获取分级数据
export const getRiskStatisticsApi = (params: object | undefined) => {
  return http.get(`/api/v1/risk-list/count`, params);
};
// 获取风险统计结果饼图数据
export const getRiksPreDataApi = (params: object | undefined) => {
  return http.get(`/api/v1/risk-list/distribute/details`, params);
};
// 获取折线图数据

export const getRiksLineDataApi = (params: object | undefined) => {
  return http.get(`/api/v1/risk-list/year-compare`, params);
};
