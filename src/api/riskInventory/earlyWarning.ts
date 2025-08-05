/*
 * @Author: liukun
 * @Date: 2023-12-18 17:22:18
 * @LastEditors: liukun
 * @LastEditTime: 2023-12-21 14:27:52
 * @FilePath: \zh-supply-risk-assess\src\api\riskInventory\earliWarning.ts
 * @Description
 *
 */
import http from '@/utils/http';
// 风险到期统计
export const getearlyWarningApi = () => {
  return http.get(`/api/v1/risk-list/warning`);
};
