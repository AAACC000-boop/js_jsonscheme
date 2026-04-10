<script setup lang="ts">
import { watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useUserStore } from './stores/user';

const userStore = useUserStore();
const router = useRouter();
const route = useRoute();

userStore.restoreUser();

const handleLogout = () => {
  userStore.logout();
  router.push('/login');
};

watch(
  () => userStore.currentUser,
  (user) => {
    if (!user && route.name !== 'login') {
      router.push('/login');
    }
  },
);
</script>

<template>
  <div class="app">
    <header v-if="userStore.currentUser" class="app-header">
      <div class="header-content">
        <h1 class="app-title">JSON Schema 表单构建器</h1>
        <nav class="app-nav">
          <router-link to="/" class="nav-link" :class="{ active: route.name === 'home' }">
            首页
          </router-link>
          <router-link
            to="/templates"
            class="nav-link"
            :class="{ active: String(route.name || '').startsWith('template') }"
          >
            表单模板
          </router-link>
        </nav>
        <div class="user-info">
          <span class="username">{{ userStore.currentUser?.username }}</span>
          <button @click="handleLogout" class="btn-logout">退出</button>
        </div>
      </div>
    </header>
    <main class="app-main">
      <router-view />
    </main>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background: #f5f7fa;
}

.app {
  min-height: 100vh;
}

.app-header {
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  width: 100%;
  margin: 0;
  padding: 0 32px;
  height: 56px;
  display: flex;
  align-items: center;
  gap: 32px;
}

.app-title {
  font-size: 18px;
  color: #333;
  margin: 0;
}

.app-nav {
  display: flex;
  gap: 24px;
  flex: 1;
}

.nav-link {
  text-decoration: none;
  color: #666;
  font-size: 14px;
  transition: color 0.2s;
}

.nav-link:hover,
.nav-link.active {
  color: #1890ff;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.username {
  color: #333;
  font-size: 14px;
}

.btn-logout {
  padding: 6px 16px;
  border: 1px solid #d9d9d9;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
}

.btn-logout:hover {
  border-color: #1890ff;
  color: #1890ff;
}

.app-main {
  width: 100%;
  max-width: 100%;
  margin: 0;
  padding: 20px 32px;
  min-height: calc(100vh - 56px);
}
</style>
