<script setup lang="ts">
import {onMounted, ref} from 'vue';
import _ from 'lodash';
import {registerApi, loginApi, getPermissionApi, resetPawApi} from '@/api/login';
import {mainStore} from '@/pinia/main';
import router from '@/router/index';
import {ElMessage, ElNotification} from 'element-plus';
const store = mainStore();
type submitFormType = {
  password: string;
  username: string;
};
type resetPawType = {
  username: string;
  oldPassword: string;
  newPassword: string;
};
onMounted(() => {
  store.loginStatus = false;
  window.sessionStorage.clear();
});
const pageStatus = ref(1); // 1-> 登录, 2-> 注册, 3-> 修改密码
const defaultLoginForm: submitFormType = {
  password: '',
  username: '',
};
const defaultRegisterForm: submitFormType = {
  password: '',
  username: '',
};
const defaultResetPawForm: resetPawType = {
  username: '',
  oldPassword: '',
  newPassword: '',
};
const loginForm = ref(_.cloneDeep(defaultLoginForm));
const registerForm = ref(_.cloneDeep(defaultRegisterForm));
const resetPawForm = ref(_.cloneDeep(defaultResetPawForm));
// 登录
const loginSubmit = async () => {
  if (_.some(loginForm.value, _.isEmpty)) return ElMessage.warning('请填写完整的用户名/密码');
  const res = await loginApi(loginForm.value);
  window.sessionStorage.setItem('token', `Bearer ${res.token}`);
  // 登陆成功后, 携带token获取用户信息, 主要是获取用户权限
  const permission = await getPermissionApi();
  store.userAuth = permission.data;
  store.loginStatus = true;
  ElNotification({
    title: '成功',
    message: '登陆成功',
    type: 'success',
    offset: 50,
    duration: 1500,
  });
  router.replace('/Home');
};
// 注册
const registerSubmit = async () => {
  if (_.some(registerForm.value, _.isEmpty)) return ElMessage.warning('请填写完整信息');
  await registerApi(registerForm.value);
  ElMessage.success('注册成功');
};
// 修改密码
const forgetPasswordSubmit = async () => {
  if (_.some(resetPawForm.value, _.isEmpty)) return ElMessage.warning('请填写完整信息');
  await resetPawApi(resetPawForm.value);
  ElMessage.success('修改成功');
};
// 切换状态
const selectStatus = (status: number) => {
  loginForm.value = _.cloneDeep(defaultLoginForm);
  registerForm.value = _.cloneDeep(defaultRegisterForm);
  resetPawForm.value = _.cloneDeep(defaultResetPawForm);
  pageStatus.value = status;
};
</script>
<template>
  <div class="loginBox width_100 height_100 p-r">
    <div class="p-a form-box text_align_c border-box">
      <p v-if="pageStatus === 1" class="title">欢迎登录</p>
      <p v-if="pageStatus === 2" class="title">注册账号</p>
      <p v-if="pageStatus === 3" class="title" :style="{margin: '6vh 0 3vh 0'}">修改密码</p>
      <div class="form-item user dis-flex">
        <div class="icon dis-flex align-items flex-x-center">
          <img src="/images/login/user_icon.png" alt="" />
        </div>
        <el-input v-if="pageStatus === 1" v-model="loginForm.username" placeholder="请输入用户名"></el-input>
        <el-input v-if="pageStatus === 2" v-model="registerForm.username" placeholder="请输入用户名"></el-input>
        <el-input v-if="pageStatus === 3" v-model="resetPawForm.username" placeholder="请输入用户名"></el-input>
      </div>
      <div v-if="pageStatus === 3" class="form-item password dis-flex">
        <div class="icon dis-flex align-items flex-x-center">
          <img src="/images/login/password_icon.png" alt="" />
        </div>
        <el-input v-model="resetPawForm.oldPassword" placeholder="请输入旧密码" type="password" show-password></el-input>
      </div>
      <div class="form-item password dis-flex">
        <div class="icon dis-flex align-items flex-x-center">
          <img src="/images/login/password_icon.png" alt="" />
        </div>
        <el-input v-if="pageStatus === 1" v-model="loginForm.password" placeholder="请输入密码" type="password" show-password @keyup.enter="loginSubmit"></el-input>
        <el-input v-if="pageStatus === 2" v-model="registerForm.password" placeholder="请输入密码" type="password" show-password @keyup.enter="registerSubmit"></el-input>
        <el-input v-if="pageStatus === 3" v-model="resetPawForm.newPassword" placeholder="请输入新密码" type="password" show-password @keyup.enter="forgetPasswordSubmit"></el-input>
      </div>

      <div v-if="pageStatus === 1" class="login-btn pointer" @click="loginSubmit">登 录</div>
      <div v-if="pageStatus === 2" class="login-btn pointer" @click="registerSubmit">注 册</div>
      <div v-if="pageStatus === 3" class="login-btn pointer" @click="forgetPasswordSubmit">提 交</div>
      <div class="forget mar_t_20">
        <span v-if="pageStatus !== 1" @click="selectStatus(1)">去登录</span>
        <span v-else>
          <span class="mar_r_10" @click="selectStatus(3)">修改密码</span>
          <span @click="selectStatus(2)">注册账号</span>
        </span>
      </div>
    </div>
  </div>
</template>
<style lang="less" scoped>
.loginBox {
  background: url('/images/login/login_bg.png') no-repeat 0 0 / 100% 100%;

  .form-box {
    top: 29.222vh;
    right: 10.7vw;
    width: 29.646vw;
    height: 51.15vh;
    padding: 0 3.125vw;
    background: url('/images/login/form_bg.png') no-repeat 0 0 / 100% 100%;
  }

  .title {
    margin-top: 7.481vh;
    margin-bottom: 5vh;
    font-size: 28px;
    font-weight: 600;
    letter-spacing: 5px;
    color: #a6d8f2;
  }

  .form-item {
    margin-bottom: 3.125vh;

    .icon {
      width: 2.708vw;
      height: 4.8958vh;
      background: url('/images/login/icon_bg.png') no-repeat 0 0 / 100% 100%;
    }

    :deep(.el-input__wrapper) {
      background: url('/images/login/input_bg.png') no-repeat 0 0 / 100% 100%;

      input::placeholder {
        letter-spacing: 2px;
        color: #83afc7; /* 设置文字颜色 */
      }
    }
  }

  .login-btn {
    height: 5.2083vh;
    font-size: 18px;
    font-weight: 600;
    line-height: 5.2083vh;
    background: url('/images/login/login_btn_bg.png') no-repeat 0 0 / 100% 100%;
  }

  .forget {
    text-align: right;

    span {
      color: #aaa;
      text-decoration-line: underline;
      cursor: pointer;
    }
  }
}
</style>
