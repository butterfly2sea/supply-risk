<script setup lang="ts">
import {ref, onMounted, nextTick} from 'vue';
import {ElMessage, ElMessageBox} from 'element-plus';
import _ from 'lodash';
import {listQueryType, roleType, authTreeType, userType} from '@/types/index';
import {getUserListApi} from '@/api/system/userManage';
import {filterEmptyQuery} from '@/utils/dataProcess';
import {getRoleListApi, deleteRoleApi, updateRoleApi, getRoleApi, createRoleApi, getAuthTreeApi} from '@/api/system/roleManage';
type userListQueryType = {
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
};
const defaultRoleForm: roleType = {
  name: '',
  remark: '',
};
const defaultUserListQuery: userListQueryType = {
  pageIndex: 1,
  pageSize: 10,
  username: '',
  roleId: '',
  startTime: '',
  endTime: '',
};
onMounted(() => {
  getList();
  getAuthTree();
});
const listQuery = ref(_.cloneDeep(defaultListQuery));
const userListQuery = ref(_.cloneDeep(defaultUserListQuery));
const roleForm = ref(_.cloneDeep(defaultRoleForm));
const tableData = ref<roleType[]>([]);
const userTableData = ref<userType[]>([]);
const authTreeData = ref<authTreeType[]>([]);
const roleId = ref(0);
let selectNodes: number[] = [];
const treeRef = ref<any>();
const total = ref(0);
const userTotal = ref(0);
const dialogVisible = ref(false);
const userListDialogVisible = ref(false);
const getList = async () => {
  const res = await getRoleListApi(listQuery.value);
  tableData.value = res.data.list || [];
  total.value = res.data.count;
};
// 添加角色
const addRole = async () => {
  roleId.value = 0;
  selectNodes = [];
  roleForm.value = _.cloneDeep(defaultRoleForm);
  dialogVisible.value = true;
  nextTick(() => {
    treeRef.value.setCheckedKeys([]);
  });
};
// 删除角色
const deleteRole = async (id: number) => {
  ElMessageBox.confirm('删除后, 该角色下的用户将使用默认权限, 确认吗?', '警告', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    await deleteRoleApi({ids: [id]});
    ElMessage.success('删除成功');
    getList();
  });
};
// 查看角色信息
const getRole = async (id: number) => {
  roleId.value = id;
  const res = await getRoleApi(roleId.value);
  Object.keys(roleForm.value).forEach(i => {
    roleForm.value[i] = res.data[i];
  });
  dialogVisible.value = true;
  nextTick(() => {
    const permissionsIds = res.data.permissions
      ? res.data.permissions
          .split(',')
          .map((i: string) => Number(i))
          .filter(
            (i: number) =>
              !authTreeData.value
                .filter(i => i?.children)
                .map(i => i.id)
                .includes(i)
          )
      : [];
    treeRef.value.setCheckedKeys(permissionsIds);
    selectNodes = [...treeRef.value.getHalfCheckedKeys(), ...treeRef.value.getCheckedKeys()];
  });
};
// 查看用户列表
const viewUsers = async (id: number) => {
  userListQuery.value.roleId = id.toString();
  await getUserList();
  userListDialogVisible.value = true;
};
const getUserList = async () => {
  const params = _.cloneDeep(filterEmptyQuery(userListQuery.value));
  const res = await getUserListApi(params);
  userTableData.value = res.data.list;
  userTotal.value = res.data.count;
  return;
};
// 获取权限树列表
const getAuthTree = async () => {
  const res = await getAuthTreeApi();
  authTreeData.value = res.data;
};
// 选择权限
const handleCheck = () => {
  selectNodes = [...treeRef.value.getHalfCheckedKeys(), ...treeRef.value.getCheckedKeys()];
};
// 确定
const confirm = async () => {
  if (roleId.value) await updateRoleApi(roleId.value, {...roleForm.value, permissions: selectNodes.join(',')});
  else await createRoleApi({...roleForm.value, permissions: selectNodes.join(',')});
  ElMessage.success(`${roleId.value ? '编辑' : '添加'}成功`);
  dialogVisible.value = false;
  getList();
};
// 取消
const cancel = () => {
  roleForm.value = _.cloneDeep(defaultRoleForm);
  dialogVisible.value = false;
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
const userHandleSizeChange = (val: number) => {
  userListQuery.value.pageIndex = 1;
  listQuery.value.pageSize = val;
  getUserList();
};
const userHandleCurrentChange = (val: number) => {
  userListQuery.value.pageIndex = val;
  getUserList();
};
const operateList = [{id: 1, label: '添加角色', icon: 'add_icon', event: addRole}];
</script>
<template>
  <div class="mainBox">
    <!-- 日志提醒 -->
    <div class="zh-card">
      <div class="zh-card-header dis-flex flex-x-center p-r">
        <p>角色列表</p>
        <ul class="pad_r_20 dis-flex btn-list f-8 p-a">
          <li v-for="item in operateList" :key="item.id" class="mar_r_10 pointer dis-flex align-items" @click="item.event">
            <img :src="`/images/${item.icon}.png`" alt="" class="mar_r_5" />
            <span>{{ item.label }}</span>
          </li>
        </ul>
      </div>
      <div class="zh-card-body">
        <el-table :data="tableData" height="77vh" highlight-current-row>
          <el-table-column prop="id" label="编号" min-width="80" align="center" />
          <el-table-column prop="name" label="角色名称" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="remark" label="描述" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column label="用户列表" min-width="100" align="center">
            <template #default="{row}">
              <span class="pointer dis-flex align-items flex-x-center" @click="viewUsers(row.id)">
                <img src="/images/table_operation_view.png" alt="" class="mar_r_10 operation-view-icon" />
                点击查看
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="remark" label="操作" min-width="200" align="center">
            <template #default="{row}">
              <div class="dis-flex flex-x-center">
                <span class="mar_r_30 pointer dis-flex align-items" @click="deleteRole(row.id)">
                  <img src="/images/table_operation_delete.png" alt="" class="mar_r_10 operation-delete-icon" />
                  删除
                </span>
                <span class="dis-flex align-items pointer" @click="getRole(row.id)">
                  <img src="/images/table_operation_edit.png" alt="" class="mar_r_10 operation-edit-icon" />
                  编辑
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
    <el-dialog v-model="dialogVisible" :title="`${roleId ? '编辑' : '添加'}角色`" width="30%" draggable :show-close="false">
      <el-form :model="roleForm" label-width="100px">
        <div class="mar_b_15">
          <el-form-item label="角色名称"> <el-input v-model="roleForm.name" /> </el-form-item>
        </div>
        <div class="mar_b_15">
          <el-form-item label="角色权限">
            <el-tree ref="treeRef" :data="authTreeData" show-checkbox node-key="id" :props="{children: 'children', label: 'name'}" @check="handleCheck" />
          </el-form-item>
        </div>
        <div>
          <el-form-item label="描述"> <el-input v-model="roleForm.remark" /> </el-form-item>
        </div>
      </el-form>

      <div class="dialog-footer dis-flex flex-x-center pad_v_20">
        <el-button @click="cancel">取 消</el-button>
        <el-button type="primary" @click="confirm"> 确 定 </el-button>
      </div>
    </el-dialog>
    <el-dialog v-model="userListDialogVisible" title="用户列表" width="50%" draggable :show-close="false">
      <el-table :data="userTableData" max-height="50vh" highlight-current-row>
        <el-table-column prop="userId" label="编号" min-width="80" align="center" />
        <el-table-column prop="username" label="用户名称" min-width="120" align="center" show-overflow-tooltip />
        <el-table-column prop="registerTime" label="注册时间" min-width="150" align="center" show-overflow-tooltip />
        <el-table-column prop="loginTime" label="上次登陆时间" min-width="150" align="center" show-overflow-tooltip />
      </el-table>
      <div class="pagination dis-flex flex-x-center mar_v_10">
        <el-pagination :current-page="userListQuery.pageIndex" :page-sizes="[10, 20, 50, 100]" small :page-size="userListQuery.pageSize" layout="total, prev,pager, next, sizes" :total="userTotal" @size-change="userHandleSizeChange" @current-change="userHandleCurrentChange"></el-pagination>
      </div>
    </el-dialog>
  </div>
</template>
<style lang="less" scoped>
.el-tree {
  width: 100%;
  max-height: 52vh;
  overflow: auto;
}
</style>
