/*
 * @Author: liukun
 * @Date: 2023-12-11 16:04:13
 * @LastEditors: liukun
 * @LastEditTime: 2023-12-26 16:45:56
 * @FilePath: \zh-supply-risk-assess\src\utils\request.ts
 * @Description:
 *
 */
import axios, {AxiosRequestConfig} from 'axios'; // 引入axios
import {ElMessage} from 'element-plus';
import type {MyResponseType} from '@/types/index';
import router from '@/router';
const {baseURL} = configUrl;
const service: any = axios.create({
  baseURL,
  timeout: 99999,
});

// http request 拦截器
service.interceptors.request.use(
  (config: AxiosRequestConfig | any) => {
    config.headers = {
      'Content-Type': 'application/json',
      'x-token': window.sessionStorage.getItem('token'),
      ...config.headers,
    };
    switch (config.urlType) {
      // 如果项目需拓展多个后端地址,添加case,并在public/config/config.js中添加配置项
      case 'api':
        config.url = baseURL + config.url;
        break;
      // 默认后端环境
      default:
        config.url = baseURL + config.url;
        break;
    }
    return config;
  },
  (error: any) => {
    ElMessage({
      showClose: true,
      message: error,
      type: 'error',
    });
    return error;
  }
);
const successCodeAry: number[] = [200, 201, 202, 204];
const errorCodeAry: number[] = [400, 401, 403, 404, 406, 410, 422, 500];
// http response 拦截器
service.interceptors.response.use(
  (response: MyResponseType) => {
    if (successCodeAry.includes(response.status)) return response.data;
  },
  (error: any) => {
    if (errorCodeAry.includes(error.response.status)) {
      ElMessage({
        showClose: true,
        message: error.response.data.msg,
        type: 'error',
      });
    }
    if (error.response.status === 401) router.replace('/Login');
    return Promise.reject(error);
  }
);
export default service;
