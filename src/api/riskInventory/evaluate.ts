/*
 * @Author: liukun
 * @Date: 2023-12-18 15:09:13
 * @LastEditors: liukun
 * @LastEditTime: 2023-12-19 18:16:37
 * @FilePath: \zh-supply-risk-assess\src\api\riskInventory\evaluate.ts
 * @Description:
 *
 */
import http from '@/utils/http';
// 各型号待处理风险列表
export const getListApi = (params: object | undefined) => {
  return http.get(`/api/v1/risk-list/model/list`, params);
};
export const getModelDetailApi = (params: object | undefined) => {
  return http.get(`/api/v1/risk-list/model/details`, params);
};
