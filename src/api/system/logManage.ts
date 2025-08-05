/*
 * @Author: liukun
 * @Date: 2023-12-18 17:22:18
 * @LastEditors: liukun
 * @LastEditTime: 2023-12-29 14:53:48
 * @FilePath: \zh-supply-risk-assess\src\api\system\logManage.ts
 * @Description
 *
 */
import http from '@/utils/http';
// 获取日志列表
export const getLogListApi = (params: object | undefined) => {
  return http.get(`/api/v1/sys/operate-log`, params);
};
export const exportLogApi = (params: object | undefined) => {
  return http.get(`/api/v1/risk-list/warning`, params, 'arraybuffer');
};
