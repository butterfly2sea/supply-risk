/*
 * @Author: liukun
 * @Date: 2023-12-18 17:22:18
 * @LastEditors: liukun
 * @LastEditTime: 2024-02-04 10:18:40
 * @FilePath: \zh-supply-risk-assess\src\api\login.ts
 * @Description
 *
 */
import http from '@/utils/http';
// 登录
export const loginApi = (params: object | undefined) => {
  return http.post(`/api/v1/login`, params);
};
// 注册
export const registerApi = (params: object | undefined) => {
  return http.post(`/api/v1/register`, params);
};
// 获取用户权限列表
export const getPermissionApi = () => {
  return http.get(`/api/v1/sys-user/permissions`);
};
// 修改密码
export const resetPawApi = (params: object | undefined) => {
  return http.put('/api/v1/user/pwd/reset', params);
};
