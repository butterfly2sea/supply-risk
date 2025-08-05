/*
 * @Author: liukun
 * @Date: 2023-12-19 16:30:18
 * @LastEditors: liukun
 * @LastEditTime: 2024-01-31 10:56:14
 * @FilePath: \zh-supply-risk-assess\src\utils\dataProcess.ts
 * @Description:
 *
 */
import {listQueryType} from '@/types/index';
// 过滤掉空的搜索项
export const filterEmptyQuery = (obj: listQueryType) => {
  // eslint-disable-next-line node/no-unsupported-features/es-builtins
  return Object.fromEntries(
    Object.entries(obj).filter(([key, value]) => {
      // 过滤掉值为 []、''、undefined、null 的键值对
      return !((Array.isArray(value) && value.length === 0) || ['', undefined, null].includes(value as string));
    })
  );
};
// 检查对象属性值是否为空
export const checkObjectsForEmptyValues = (obj: object) => {
  // 使用Object.values()获取对象的所有属性值
  const values = Object.values(obj);
  // 遍历属性值数组，检查是否有空/null/undefined
  return values.every(value => {
    return ![null, undefined, ''].includes(value);
  });
};
// 重置bus的值
export const resetBusValue = (bus: any) => {
  const valuesArray = Array.from(bus['all'].values());
  valuesArray.forEach((item: any, index) => {
    if (item.length > 1) valuesArray[index] = [item[item.length - 1]];
  });
  // 将修改后的值重新设置到 Map 中
  valuesArray.forEach((newValue, index) => {
    bus['all'].set([...bus['all'].keys()][index], newValue);
  });
};
