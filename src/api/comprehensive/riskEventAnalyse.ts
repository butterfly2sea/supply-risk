/*
 * @Author: liukun
 * @Date: 2024-02-20 17:27:33
 * @LastEditors: liukun
 * @LastEditTime: 2024-02-27 16:06:42
 * @FilePath: \zh-supply-risk-assess\src\api\comprehensive\riskEventAnalyse.ts
 * @Description:
 *
 */
import http from '@/utils/http';
// 风险事件影响的供应商分布数据
export const getMapPointDistributionApi = (params: object | undefined) => {
  return http.get(`/api/v1/risk-event/analyze`, params);
};
// 风险事件影响的型号分析列表数据
export const getInfluencedModelListApi = (params: object | undefined) => {
  return http.get(`/api/v1/risk-event/model-analyze`, params);
};
// 点击区域查询供应商的信息
export const getAreaSupplierListApi = (params: object | undefined) => {
  return http.get(`/api/v1/risk-event/analyze/details`, params);
};
