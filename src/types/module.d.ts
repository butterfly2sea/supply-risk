/*
 * @Author       : laofan
 * @Date         : 2023-02-24 11:16:03
 * @LastEditors: 老范
 * @LastEditTime: 2023-05-10 11:04:14
 * @Description  : 第三方包及全局变量相关声明文件
 */

// 没有ts声明文件的第三方包可以以下行为例主动声明
// declare module 'element-plus';
// declare module 'axios';

declare module '*.vue' {
  import {ComponentOptions} from 'vue';
  const CompomemtOptions: ComponentOptions;
  export default CompomemtOptions;
}
