/*
 * @Author: liukun
 * @Date: 2023-12-18 17:22:18
 * @LastEditors: liukun
 * @LastEditTime: 2024-02-28 13:27:34
 * @FilePath: \zh-supply-risk-assess\src\api\home.ts
 * @Description
 *
 */
import http from '@/utils/http';
// 风险提醒列表
export const getRemindListApi = (params: object | undefined) => {
  return http.get(`/api/v1/risk-list/remind`, params);
};
// 风险趋势信息
export const getRiskTrendApi = () => {
  return http.get(`/api/v1/risk-list/trend`);
};
// 指标看板信息
export const getRiskBoardApi = () => {
  return http.get(`/api/v1/risk-list/index-board`);
};
