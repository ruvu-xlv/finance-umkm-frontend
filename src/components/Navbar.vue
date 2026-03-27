<template>
  <nav class="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between h-16">
        <div class="flex items-center">
          <router-link to="/" class="flex items-center space-x-2">
            <Wallet class="w-6 h-6 text-blue-600" />
            <span class="font-bold text-xl text-gray-800">FinUMKM</span>
          </router-link>

          <div class="hidden md:flex ml-10 space-x-4">
            <router-link
              to="/"
              class="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50 transition"
              active-class="text-blue-600 bg-blue-50"
            >
              Dashboard
            </router-link>
            <router-link
              to="/my-loans"
              class="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50 transition"
              active-class="text-blue-600 bg-blue-50"
            >
              Pengajuanku
            </router-link>
            <router-link
              to="/payment-schedules"
              class="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50 transition"
              active-class="text-blue-600 bg-blue-50"
            >
              Jadwal Cicilan
            </router-link>
            <router-link
              to="/payment-history"
              class="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50 transition"
              active-class="text-blue-600 bg-blue-50"
            >
              Riwayat Bayar
            </router-link>
          </div>
        </div>

        <div class="flex items-center space-x-4">
          <div class="flex items-center space-x-2">
            <div
              class="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center"
            >
              <User class="w-4 h-4 text-blue-600" />
            </div>
            <span class="text-sm font-medium text-gray-700 hidden md:block">{{
              authStore.userName
            }}</span>
          </div>
          <button
            @click="handleLogout"
            class="text-gray-500 hover:text-red-600 transition"
          >
            <LogOut class="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { Wallet, User, LogOut } from "lucide-vue-next";
import { useAuthStore } from "../stores/auth";
import { useRouter } from "vue-router";

const authStore = useAuthStore();
const router = useRouter();

const handleLogout = async () => {
  await authStore.logout();
  router.push("/login");
};
</script>
