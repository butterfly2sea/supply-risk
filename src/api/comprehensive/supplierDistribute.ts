/*
 * @Author: liukun
 * @Date: 2024-02-20 16:02:54
 * @LastEditors: liukun
 * @LastEditTime: 2024-02-27 15:02:26
 * @FilePath: \zh-supply-risk-assess\src\api\comprehensive\supplierDistribute.ts
 */
import http from '@/utils/http';
// 获取国家/省/市数据
export const getAreaDataApi = (params: object | undefined) => {
  return http.get(`/api/v1/city`, params);
};
// 获取供应商列表
export const getSupplierListApi = (params: object | undefined) => {
  return http.get(`/api/v1/supply-info`, params);
};
// 获取供应商地图点位分布数据
export const getSupplierMapPointApi = (params: object | undefined) => {
  return http.get(`/api/v1/supply-info/analyze`, params);
};
