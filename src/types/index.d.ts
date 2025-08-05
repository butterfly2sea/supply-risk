/*
 * @Author       : 老范
 * @Date         : 2022-08-12 13:38:01
 * @LastEditors: liukun
 * @LastEditTime: 2024-02-28 15:07:52
 * @Description  : 公用types
 */

export interface MyResponseType<T = any> {
  status: number;
  message?: string;
  data: T;
}
export interface GeoJsonType {
  type: string;
  features: featureType[];
}
export interface featureType {
  type: string;
  geometry: geometryType;
  id?: string;
  properties: propertiesType;
}
export interface propertiesType {
  name: string; // 名称
  enName: string; // 中文名称
  coordinates: number[]; // 经纬度
  eventCount: number; // 事件数量
  riskIndexTotal: number; // 风险指数数量
  maxRiskIndex: number; // 风险指数最大值
}

interface geometryType {
  coordinates: number[];
  type: string;
}

export interface riskType {
  [key: string]: string | number | undefined | boolean;
  affectedModel?: string; // 影响型号
  causeOfRisk?: string; // 风险产生原因
  group?: string; // 填报单位
  isResolve?: number; // 解决状态 0全部，1未解决，2已解决, 3无法解决
  modelField?: string; // 型号领域
  nature?: string; // 性质
  resolveRiskTimer?: number; // 风险解决预计时长
  resolveRiskYear?: string; // 风险解决年度
  resource?: string; // 资源需求
  riskCategory?: string; // 风险类别
  riskImpact?: string; // 风险产生影响
  riskLeadingResolution?: string; // 风险解决牵头单位
  riskLevel?: string; // 风险等级
  riskPoint?: string; // 风险点
  riskReportingTime?: string; // 风险上报时间
  riskResolutionBasis?: string; // 风险解决依据
  riskSolutions?: string; // 应对措施和解决方案
  unableResolveCause?: string; // 无法解决原因
  warningTime?: string; // 预警时间
  warningTimeList?: string[]; // 预警时间
  warnLevel?: number; // 预警级别
  warnLevelLabel?: string; // 预警级别标签
  resolveTime?: string; // 解决时间
  riskRemindTime?: number; // 距离过期天数
}
export interface listQueryType extends riskType {
  pageIndex?: number;
  pageSize?: number;
}
export interface riksProductType {
  [key: string]: string | number;
  area: string; // 地区
  capacity: number; // 产能
  id: number;
  influenceLevel: number; // 影响程度
  isOrphanSupplier: number; // 孤源供应商
  level: number; // 风险等级
  parentProduct: string; // 父产品
  product: string; // 产品
  productBuyCycle: number;
  productBuyQuantity: number;
  productReserveQuantity: number;
  isCalculate: number; // 风险影响等级 0-无影响, 1-中度影响, 2-重度影响
  riskDuration: number; // 持续天数
  riskIndex: number; // 风险指数
  productBuyUnit: string;
  productReserveUnit: string;
  productSubstitute: string;
  supplier: string; // 供应商
  supplierNature: string; // 供应商性质
  children?: riksProductType[];
}
export interface riskEventType {
  [key: string]: string | number | boolean;
  id: number;
  area: string; // 地区
  createTime: string; // 创建时间
  eventContent: string; // 事件内容
  eventTime: string; // 事件发生时间
  isIdentify: boolean; // 事件是否已识别
  product: string; // 产品
  riskDuration: number; // 持续天数
  riskProbability: number; // 风险概率
  supplier: string; // 供应商
  userName: string; // 用户名
}
export interface eventWarningType {
  [key: string]: string | number;
  id?: number;
  categoryName: string;
  level: number;
  value: string | number;
  color: string;
}
export interface userType {
  [key: string]: string | number;
  username: string; // 用户名
  userId: number; // 用户id
  roleId: number; // 角色id
  roleName: string; // 角色名
  loginTime: string; // 上次登录时间
  registerTime: string; // 注册时间
}
export interface roleType {
  [key: string]: string | number;
  id?: number; // 角色id
  name: string; // 角色名
  permissions?: string; // 权限
  remark: string; // 备注
}
export interface authTreeType {
  id: number;
  parentId: number; // 父id
  name: string; // 权限名称
  displayName: string; // 权限显示名称
  level: number; // 权限等级
  path: string; // 权限路径
  children: authTreeType[];
}
export interface tabListType {
  id: number;
  d_icon: string;
  s_icon: string;
  label1: string;
  label2: string;
  label3?: string;
  d_bg: string;
  s_bg: string;
}
