<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div v-if="loading" class="flex justify-center items-center h-64">
      <div
        class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"
      ></div>
    </div>

    <template v-else>
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-gray-800">
          Halo, {{ authStore.userName }}! 👋
        </h1>
        <p class="text-gray-500 mt-1">
          Selamat datang di Digital Pembiayaan UMKM
        </p>
      </div>

      <!-- Cek apakah ada loan aktif -->
      <div v-if="activeLoan" class="space-y-6">
        <!-- Stats Cards -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div class="card">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm text-gray-500">Total Pinjaman</p>
                <p class="text-2xl font-bold text-gray-800">
                  {{ formatMoney(activeLoan.amount) }}
                </p>
              </div>
              <div
                class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center"
              >
                <Wallet class="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div class="card">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm text-gray-500">Sisa Pinjaman</p>
                <p class="text-2xl font-bold text-gray-800">
                  {{ formatMoney(calculateRemainingBalance()) }}
                </p>
              </div>
              <div
                class="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center"
              >
                <CircleDollarSign class="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div class="card">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm text-gray-500">Progress</p>
                <p class="text-2xl font-bold text-gray-800">
                  {{ calculateProgress() }}%
                </p>
              </div>
              <div
                class="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center"
              >
                <TrendingUp class="w-6 h-6 text-green-600" />
              </div>
            </div>
            <div class="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                class="h-full bg-green-500 rounded-full transition-all"
                :style="{ width: `${calculateProgress()}%` }"
              ></div>
            </div>
          </div>

          <div class="card">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm text-gray-500">Cicilan Berikutnya</p>
                <p class="text-2xl font-bold text-gray-800">
                  {{ formatMoney(nextSchedule?.amount) }}
                </p>
              </div>
              <div
                class="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center"
              >
                <Calendar class="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <p v-if="nextSchedule?.due_date" class="text-xs text-gray-500 mt-1">
              Jatuh tempo: {{ formatDate(nextSchedule.due_date) }}
            </p>
          </div>
        </div>

        <!-- Ringkasan Pinjaman -->
        <div class="card">
          <h2 class="text-lg font-semibold text-gray-800 mb-4">
            Ringkasan Pinjaman
          </h2>
          <div class="space-y-3">
            <div class="flex justify-between items-center py-2 border-b">
              <span class="text-gray-600">Pinjaman</span>
              <span class="font-medium">{{
                formatMoney(activeLoan.amount)
              }}</span>
            </div>
            <div class="flex justify-between items-center py-2 border-b">
              <span class="text-gray-600">Tenor</span>
              <span class="font-medium"
                >{{ activeLoan.tenor_months }} bulan</span
              >
            </div>
            <div class="flex justify-between items-center py-2 border-b">
              <span class="text-gray-600">Cicilan per Bulan</span>
              <span class="font-medium">{{
                formatMoney(activeLoan.monthly_installment)
              }}</span>
            </div>
            <div class="flex justify-between items-center py-2 border-b">
              <span class="text-gray-600">Sudah Dibayar</span>
              <span class="font-medium text-green-600">{{
                formatMoney(calculatePaidAmount())
              }}</span>
            </div>
            <div class="flex justify-between items-center py-2">
              <span class="text-gray-600">Sisa Pinjaman</span>
              <span class="font-medium text-yellow-600">{{
                formatMoney(calculateRemainingBalance())
              }}</span>
            </div>
          </div>
        </div>

        <!-- Tombol Bayar -->
        <div
          v-if="nextSchedule && !nextSchedule.is_paid"
          class="card bg-gradient-to-r from-blue-500 to-blue-600 text-white"
        >
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p class="text-blue-100">Cicilan Berikutnya</p>
              <p class="text-3xl font-bold mt-1">
                {{ formatMoney(nextSchedule.amount) }}
              </p>
              <p class="text-blue-100 mt-2">
                Jatuh tempo: {{ formatDate(nextSchedule.due_date) }}
                <span v-if="daysLeft > 0" class="ml-2">
                  ({{ daysLeft }} hari lagi)
                </span>
                <span v-else-if="daysLeft === 0" class="ml-2">
                  (Hari ini!)
                </span>
                <span v-else class="ml-2 text-yellow-200">
                  (Terlambat {{ Math.abs(daysLeft) }} hari)
                </span>
              </p>
            </div>
            <router-link
              :to="`/pay/${activeLoan.id}`"
              class="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition"
            >
              Bayar Sekarang
            </router-link>
          </div>
        </div>
      </div>

      <!-- Jika tidak ada loan aktif -->
      <div v-else class="text-center py-12">
        <p class="text-gray-500">Belum ada pinjaman aktif</p>
        <router-link to="/my-loans" class="btn-primary inline-block mt-4">
          Ajukan Pinjaman
        </router-link>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import {
  Wallet,
  CircleDollarSign,
  TrendingUp,
  Calendar,
} from "lucide-vue-next";
import { useAuthStore } from "../stores/auth";
import { loanAPI } from "../api";

const authStore = useAuthStore();
const loans = ref([]);
const activeLoan = ref(null);
const loading = ref(true);

// Hitung total cicilan yang sudah dibayar
const calculatePaidAmount = () => {
  if (!activeLoan.value?.payment_schedules) return 0;
  return activeLoan.value.payment_schedules
    .filter((s) => s.is_paid)
    .reduce((sum, s) => sum + parseFloat(s.amount), 0);
};

// Hitung sisa pinjaman
const calculateRemainingBalance = () => {
  if (!activeLoan.value?.payment_schedules) return 0;
  return activeLoan.value.payment_schedules
    .filter((s) => !s.is_paid)
    .reduce((sum, s) => sum + parseFloat(s.amount), 0);
};

// Hitung progress (%)
const calculateProgress = () => {
  const total = parseFloat(activeLoan.value?.total_repayment || 0);
  const paid = calculatePaidAmount();
  if (total === 0) return 0;
  return Math.round((paid / total) * 100);
};

// Cari schedule yang belum dibayar (next payment)
const nextSchedule = computed(() => {
  if (!activeLoan.value?.payment_schedules) return null;
  return activeLoan.value.payment_schedules
    .filter((s) => !s.is_paid)
    .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))[0];
});

// Hitung hari tersisa
const daysLeft = computed(() => {
  if (!nextSchedule.value?.due_date) return 0;
  const today = new Date();
  const dueDate = new Date(nextSchedule.value.due_date);
  const diffTime = dueDate - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
});

const formatMoney = (value) => {
  if (!value) return "-";
  if (typeof value === "string" && value.includes("Rp")) return value;
  return `Rp ${Number(value).toLocaleString("id-ID")}`;
};

const formatDate = (date) => {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const loadData = async () => {
  loading.value = true;
  try {
    const loansRes = await loanAPI.myLoans();
    loans.value = loansRes.data.data || [];

    // Cari loan yang statusnya active atau disbursed
    activeLoan.value = loans.value.find(
      (l) => l.status === "active" || l.status === "disbursed",
    );

    console.log("Active Loan:", activeLoan.value);
    console.log("Payment Schedules:", activeLoan.value?.payment_schedules);
  } catch (error) {
    console.error("Error loading dashboard:", error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadData();
});
</script>