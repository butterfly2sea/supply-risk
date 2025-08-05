/*
 * @Author: liukun
 * @Date: 2023-12-18 17:22:18
 * @LastEditors: liukun
 * @LastEditTime: 2024-01-17 16:59:15
 * @FilePath: \zh-supply-risk-assess\src\api\system\roleManage.ts
 * @Description
 *
 */
import http from '@/utils/http';
// 获取角色列表
export const getRoleListApi = (params: object | undefined) => {
  return http.get(`/api/v1/role`, params);
};
// 获取角色信息
export const getRoleApi = (id: number) => {
  return http.get(`/api/v1/role/${id}`);
};
// 添加
export const createRoleApi = (params: object | undefined) => {
  return http.post(`/api/v1/role`, params);
};
// 删除
export const deleteRoleApi = (params: object | undefined) => {
  return http.delete(`/api/v1/role`, params);
};
// 编辑
export const updateRoleApi = (id: number, params: object | undefined) => {
  return http.put(`/api/v1/role/${id}`, params);
};
// 获取权限树
export const getAuthTreeApi = () => {
  return http.get(`/api/v1/role/permissions`);
};
