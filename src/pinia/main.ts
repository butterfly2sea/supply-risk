/*
 * @Author: 老范
 * @Date: 2023-05-10 15:02:19
 * @LastEditors: liukun
 * @LastEditTime: 2024-03-04 14:39:31
 * @Description: 请填写简介
 */
/*
 * @Author: ylx ylx@qq.com
 * @Date: 2022-10-28 16:09:02
 * @LastEditors: ylx ylx@qq.com
 * @LastEditTime: 2022-10-28 21:07:25
 * @FilePath: \zh-supply-risk-assess\src\pinia\main.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import {defineStore} from 'pinia';
import {authTreeType} from '@/types/index';
interface State {
  loginStatus: boolean;
  userAuth: authTreeType[];
  currentRouter: string;
  colorPickerKeys: {title: string; key: string}[];
}

const defaultState: State = {
  loginStatus: false, // 登录状态
  userAuth: [],
  currentRouter: '',
  colorPickerKeys: [
    {title: '风险影响程度分级', key: 'influenceLevel'},
    {title: '风险指数分级', key: 'riskIndex'},
  ],
};

export const mainStore = defineStore('main', {
  state: () => {
    return defaultState;
  },
  getters: {},
  actions: {},
});
