import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { authAPI } from "../api";

export const useAuthStore = defineStore("auth", () => {
  const token = ref(localStorage.getItem("token") || null);
  const user = ref(JSON.parse(localStorage.getItem("user") || "null"));
  const loading = ref(false);

  const isAuthenticated = computed(() => !!token.value);
  const isUmkm = computed(() => user.value?.role === "umkm");
  const userName = computed(() => user.value?.full_name || "User");
  const userEmail = computed(() => user.value?.email || "");

  const login = async (email, password) => {
    loading.value = true;
    try {
      const response = await authAPI.login({ email, password });
      if (response.data.success) {
        token.value = response.data.data.access_token;
        user.value = response.data.data.user;
        localStorage.setItem("token", token.value);
        localStorage.setItem("user", JSON.stringify(user.value));
        return { success: true };
      }
      return { success: false, message: response.data.message };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Login gagal",
      };
    } finally {
      loading.value = false;
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      token.value = null;
      user.value = null;
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
  };

  const fetchUser = async () => {
    try {
      const response = await authAPI.me();
      if (response.data.success) {
        user.value = response.data.data;
        localStorage.setItem("user", JSON.stringify(user.value));
      }
    } catch (error) {
      console.error("Fetch user error:", error);
    }
  };

  return {
    token,
    user,
    loading,
    isAuthenticated,
    isUmkm,
    userName,
    userEmail,
    login,
    logout,
    fetchUser,
  };
});
