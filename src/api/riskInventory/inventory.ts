/*
 * @Author: liukun
 * @Date: 2023-12-15 09:45:26
 * @LastEditors: liukun
 * @LastEditTime: 2023-12-20 09:32:54
 * @FilePath: \zh-supply-risk-assess\src\api\riskInventory\inventory.ts
 * @Description:
 *
 */
import http from '@/utils/http';
// 获取清单列表
export const getRiskListApi = (params: object | undefined) => {
  return http.get(`/api/v1/risk-list`, params);
};
// 创建风险清单
export const createRiskApi = (params: object | undefined) => {
  return http.post(`/api/v1/risk-list`, params);
};
// 删除风险清单
export const deleteRiskApi = (params: object | undefined) => {
  return http.delete(`/api/v1/risk-list`, params);
};
// 导出风险清单
export const exportRisksApi = (params: object | undefined) => {
  return http.get(`/api/v1/risk-list/download`, params, 'arraybuffer');
};
// 导出风险清单模板
export const exportRiskTemplateApi = () => {
  return http.get(`/api/v1/risk-list/download-template`, undefined, 'arraybuffer');
};
// 导入风险清单
export const importRisksApi = (params: object | undefined) => {
  return http.post(`/api/v1/risk-list/upload`, params);
};
// 获取风险清单详情
export const getRiskApi = (id: number) => {
  return http.get(`/api/v1/risk-list/${id}`);
};
// 修改风险清单
export const updateRiskApi = (id: number, params: object | undefined) => {
  return http.put(`/api/v1/risk-list/${id}`, params);
};
