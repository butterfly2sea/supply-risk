<script setup lang="ts">
import {ref, onMounted} from 'vue';
import {ElMessage, ElMessageBox} from 'element-plus';
import _ from 'lodash';
import {filterEmptyQuery} from '@/utils/dataProcess';
import {getUserListApi, resetPasswordApi, deleteUserApi, updateUserApi, getUserApi} from '@/api/system/userManage';
import {getRoleListApi} from '@/api/system/roleManage';
import {userType, roleType} from '@/types/index';
type listQueryType = {
  pageIndex: number;
  pageSize: number;
  username: string;
  startTime: string;
  endTime: string;
  roleId: string;
};
const defaultListQuery: listQueryType = {
  pageIndex: 1,
  pageSize: 10,
  username: '',
  roleId: '',
  startTime: '',
  endTime: '',
};
onMounted(() => {
  getRoleList();
  getList();
});
const listQuery = ref<listQueryType>(_.cloneDeep(defaultListQuery));
const tableData = ref<userType[]>([]);
const roleList = ref<roleType[]>([]);
const total = ref(0);
const userId = ref(0); // 用户id
const dialogVisible = ref(false);
const userInfo = ref({roleId: 0} as userType);
// 重置筛选条件
const resetGetList = () => {
  listQuery.value = _.cloneDeep(defaultListQuery);

  getList();
};
const getList = async () => {
  const params = _.cloneDeep(filterEmptyQuery(listQuery.value));
  const res = await getUserListApi(params);
  tableData.value = res.data.list || [];
  total.value = res.data.count;
};
// 获取角色列表
const getRoleList = async () => {
  const res = await getRoleListApi({pageIndex: -1, pageSize: -1});
  roleList.value = res.data.list || [];
};
// 删除用户
const deleteUser = async (id: number) => {
  ElMessageBox.confirm('删除后不可恢复, 确认吗?', 'Warning', {
    type: 'warning',
  }).then(async () => {
    await deleteUserApi(id);
    ElMessage.success('删除成功');
    getList();
  });
};
// 更新用户信息
const updateUser = async (id: number) => {
  userId.value = id;
  dialogVisible.value = true;
  const res = await getUserApi(id);
  userInfo.value.roleId = res.data.roleId;
};
// 重载用户密码
const resetPassword = async (id: number) => {
  console.log({userId: id});
  await resetPasswordApi({userId: id});
  ElMessage.success('重置成功');
};
// 确定修改
const confirm = async () => {
  await updateUserApi(userId.value, userInfo.value);
  ElMessage.success('修改成功');
  dialogVisible.value = false;
  getList();
};
const handleSizeChange = (val: number) => {
  listQuery.value.pageIndex = 1;
  listQuery.value.pageSize = val;
  getList();
};
const handleCurrentChange = (val: number) => {
  listQuery.value.pageIndex = val;
  getList();
};
const operateList = [{id: 2, label: '重置筛选条件', icon: 'reset_icon', event: resetGetList}];
</script>
<template>
  <div class="mainBox">
    <!-- 日志提醒 -->
    <div class="zh-card">
      <div class="zh-card-header dis-flex flex-x-center p-r">
        <p>用户列表</p>
        <ul class="pad_r_20 dis-flex btn-list f-8 p-a">
          <li v-for="item in operateList" :key="item.id" class="mar_r_10 pointer dis-flex align-items" @click="item.event">
            <img :src="`/images/${item.icon}.png`" alt="" class="mar_r_5" />
            <span>{{ item.label }}</span>
          </li>
        </ul>
      </div>
      <div class="zh-card-body">
        <el-form :model="listQuery" label-width="120px" class="pad_10">
          <el-row>
            <el-col :span="4">
              <el-form-item label="用户名称"> <el-input v-model="listQuery.username" clearable /> </el-form-item
            ></el-col>
            <el-col :span="4">
              <el-form-item label="角色">
                <el-select v-model="listQuery.roleId" clearable placeholder="请选择" class="width_100" filterable>
                  <el-option v-for="item in roleList" :key="item.id" :label="item.name" :value="item.id" />
                </el-select> </el-form-item
            ></el-col>
            <el-col :span="8">
              <el-form-item label="注册时间">
                <el-row class="width_100">
                  <el-col :span="10">
                    <el-date-picker v-model="listQuery.startTime" type="datetime" placeholder="选择时间" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss"></el-date-picker>
                  </el-col>
                  <el-col :span="2"> <div class="mar_h_10 text_align_c">~</div></el-col>
                  <el-col :span="10"> <el-date-picker v-model="listQuery.endTime" type="datetime" placeholder="选择时间" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss"></el-date-picker></el-col>
                </el-row> </el-form-item
            ></el-col>

            <el-col :span="2">
              <el-button class="mar_l_30 f-7 pointer" @click="getList">查询</el-button>
            </el-col>
          </el-row>
        </el-form>
        <el-table :data="tableData" height="72vh" highlight-current-row>
          <el-table-column prop="userId" label="编号" min-width="80" align="center" />
          <el-table-column prop="username" label="用户名称" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="registerTime" label="注册时间" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="roleName" label="角色" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="loginTime" label="上次登陆时间" min-width="100" align="center" show-overflow-tooltip />
          <el-table-column label="操作" min-width="200" align="center">
            <template #default="{row}">
              <div class="dis-flex flex-x-center">
                <span class="mar_r_30 pointer dis-flex align-items" @click="deleteUser(row.userId)">
                  <img src="/images/table_operation_delete.png" alt="" class="mar_r_10 operation-delete-icon" />
                  删除
                </span>
                <span class="mar_r_30 dis-flex align-items pointer" @click="updateUser(row.userId)">
                  <img src="/images/table_operation_edit.png" alt="" class="mar_r_10 operation-edit-icon" />
                  修改角色
                </span>
                <span class="dis-flex align-items pointer" @click="resetPassword(row.userId)">
                  <img src="/images/table_operation_reset.png" alt="" class="mar_r_10 operation-reset-icon" />
                  重置密码
                </span>
              </div>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination dis-flex flex-x-center mar_v_10">
          <el-pagination :current-page="listQuery.pageIndex" :page-sizes="[15, 30, 50, 100]" small :page-size="listQuery.pageSize" layout="total, prev,pager, next, sizes" :total="total" @size-change="handleSizeChange" @current-change="handleCurrentChange"></el-pagination>
        </div>
      </div>
    </div>
    <el-dialog v-model="dialogVisible" title="修改角色" width="30%" draggable :show-close="false" top="25vh">
      <el-form :model="userInfo" label-width="80px" class="pad_10">
        <el-form-item label="角色">
          <el-select v-model="userInfo.roleId" placeholder="请选择" class="width_100" filterable>
            <el-option v-for="item in roleList" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <div class="dialog-footer dis-flex flex-x-center pad_v_20">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="confirm"> 确 定 </el-button>
      </div>
    </el-dialog>
  </div>
</template>
