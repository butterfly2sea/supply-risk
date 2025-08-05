/*
 * @Author: liukun
 * @Date: 2023-12-18 17:22:18
 * @LastEditors: liukun
 * @LastEditTime: 2024-02-04 09:08:33
 * @FilePath: \zh-supply-risk-assess\src\api\system\userManage.ts
 * @Description
 *
 */
import http from '@/utils/http';
// 获取用户列表
export const getUserListApi = (params: object | undefined) => {
  return http.get(`/api/v1/sys-user`, params);
};
// 获取用户信息
export const getUserApi = (id: number) => {
  return http.get(`/api/v1/sys-user/${id}`);
};
// 重置密码
export const resetPasswordApi = (params: object | undefined) => {
  return http.put(`/api/v1/sys-user/pwd/reset`, params);
};
// 删除
export const deleteUserApi = (id: number) => {
  return http.delete(`/api/v1/sys-user/${id}`);
};
// 编辑
export const updateUserApi = (id: number, params: object | undefined) => {
  return http.put(`/api/v1/sys-user/${id}`, params);
};
