/*
 * @Author: liukun
 * @Date: 2023-12-19 11:03:09
 * @LastEditors: liukun
 * @LastEditTime: 2023-12-20 13:36:24
 * @FilePath: \zh-supply-risk-assess\src\api\riskInventory\examineManage.ts
 * @Description:
 *
 */
import http from '@/utils/http';
// 列表
export const getScoreListApi = (params: object | undefined) => {
  return http.get(`/api/v1/risk-list/score`, params);
};
// 导出
export const exportScoreApi = (params: object | undefined) => {
  return http.get(`/api/v1/risk-list/score/export`, params, 'arraybuffer');
};
