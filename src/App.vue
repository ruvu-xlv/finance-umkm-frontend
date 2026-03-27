<template>
  <div class="min-h-screen bg-gray-50">
    <Navbar v-if="authStore.isAuthenticated" />
    <router-view />
  </div>
</template>

<script setup>
import Navbar from "./components/Navbar.vue";
import { useAuthStore } from "./stores/auth";

const authStore = useAuthStore();
</script>
