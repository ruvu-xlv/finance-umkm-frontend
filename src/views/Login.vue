<template>
  <div
    class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100"
  >
    <div class="max-w-md w-full mx-4">
      <div class="bg-white rounded-2xl shadow-xl p-8">
        <div class="text-center mb-8">
          <div class="flex justify-center mb-4">
            <div
              class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center"
            >
              <Wallet class="w-8 h-8 text-blue-600" />
            </div>
          </div>
          <h2 class="text-2xl font-bold text-gray-800">
            Digital Pembiayaan UMKM
          </h2>
          <p class="text-gray-500 mt-2">Silakan login untuk melanjutkan</p>
        </div>

        <form @submit.prevent="handleLogin" class="space-y-5">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1"
              >Email</label
            >
            <input
              v-model="form.email"
              type="email"
              class="input"
              placeholder="umkm@example.com"
              required
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1"
              >Password</label
            >
            <input
              v-model="form.password"
              type="password"
              class="input"
              placeholder="••••••"
              required
            />
          </div>

          <Alert v-if="errorMessage" type="error" :message="errorMessage" />

          <button
            type="submit"
            :disabled="authStore.loading"
            class="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          >
            {{ authStore.loading ? "Memproses..." : "Login" }}
          </button>
        </form>

        <div class="mt-6 text-center text-sm text-gray-500">
          <p>Demo akun:</p>
          <p class="font-mono text-xs">umkm_maju_satu@example.com / password</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { Wallet } from "lucide-vue-next";
import { useAuthStore } from "../stores/auth";
import Alert from "../components/Alert.vue";

const router = useRouter();
const authStore = useAuthStore();

const form = ref({
  email: "",
  password: "",
});

const errorMessage = ref("");

const handleLogin = async () => {
  errorMessage.value = "";

  const result = await authStore.login(form.value.email, form.value.password);

  if (result.success) {
    router.push("/");
  } else {
    errorMessage.value = result.message;
  }
};
</script>
