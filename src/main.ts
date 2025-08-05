/*
 * @Author: 老范
 * @Date: 2023-02-24 09:53:51
 * @LastEditors: liukun
 * @LastEditTime: 2024-02-04 10:40:13
 * @Description: 请填写简介
 */
import {createApp} from 'vue';
import '@/style.css';
import App from '@/App.vue';
import router from '@/router/index';
import {store} from '@/pinia/index';
import ElementPlus from 'element-plus';
import * as ElementPlusIconsVue from '@element-plus/icons-vue';
import 'element-plus/dist/index.css';
import '@/assets/css/grobal.less';
import zhCn from 'element-plus/es/locale/lang/zh-cn';
import {mainStore} from '@/pinia/main';
import {getPermissionApi} from '@/api/login';
const app = createApp(App);
// 全局注册输入框入焦指令
app.directive('focus', {
  mounted(el) {
    const input = el.getElementsByTagName('input')[0];
    input.focus();
  },
});
app.use(store);
// 挂载element-icon
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}
const storeData = mainStore();

const initializeApp = async () => {
  if (window.sessionStorage.getItem('token')) {
    try {
      const res = await getPermissionApi();
      storeData.userAuth = res.data;
      storeData.loginStatus = true;
      app.use(router);
    } catch (error) {
      app.use(router);
      window.sessionStorage.clear();
      storeData.loginStatus = false;
      console.error('token失效, 需要重新登陆', error);
    }
    app.use(ElementPlus, {locale: zhCn});
    app.mount('#app');
  } else {
    app.use(router);
    app.use(ElementPlus, {locale: zhCn});
    app.mount('#app');
  }
};

// 调用异步函数
initializeApp();
