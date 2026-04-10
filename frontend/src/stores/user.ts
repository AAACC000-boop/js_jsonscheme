/**
 * @fileoverview 用户状态管理
 * @description 使用Pinia管理用户登录状态和用户信息
 */

import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import type { LoginResponse } from '@/types';

/**
 * 用户状态Store
 */
export const useUserStore = defineStore('user', () => {
  // State
  const userId = ref<number | null>(null);
  const username = ref<string>('');
  const isLoggedIn = computed(() => !!userId.value);

  // Actions
  /**
   * 设置用户信息
   * @param user - 登录响应数据
   */
  function setUser(user: LoginResponse): void {
    userId.value = user.id;
    username.value = user.username;
    // 持久化到localStorage
    localStorage.setItem('userId', String(user.id));
    localStorage.setItem('username', user.username);
  }

  /**
   * 从localStorage恢复用户状态
   */
  function restoreUser(): void {
    const storedUserId = localStorage.getItem('userId');
    const storedUsername = localStorage.getItem('username');
    if (storedUserId && storedUsername) {
      userId.value = parseInt(storedUserId, 10);
      username.value = storedUsername;
    }
  }

  /**
   * 清除用户状态（登出）
   */
  function clearUser(): void {
    userId.value = null;
    username.value = '';
    localStorage.removeItem('userId');
    localStorage.removeItem('username');
  }

  return {
    userId,
    username,
    isLoggedIn,
    setUser,
    restoreUser,
    clearUser,
  };
});
