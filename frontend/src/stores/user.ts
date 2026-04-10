import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { User } from '../types';
import { userApi } from '../services/api';

export const useUserStore = defineStore('user', () => {
  const currentUser = ref<User | null>(null);

  const login = async (username: string) => {
    const response = await userApi.login(username);
    currentUser.value = response.data;
    localStorage.setItem('user', JSON.stringify(response.data));
    return response.data;
  };

  const logout = () => {
    currentUser.value = null;
    localStorage.removeItem('user');
  };

  const restoreUser = () => {
    const saved = localStorage.getItem('user');
    if (saved) {
      currentUser.value = JSON.parse(saved);
    }
  };

  return {
    currentUser,
    login,
    logout,
    restoreUser,
  };
});
