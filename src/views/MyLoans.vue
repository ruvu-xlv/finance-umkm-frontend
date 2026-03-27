<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div class="mb-6 flex justify-between items-center">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">Pengajuan Pinjaman</h1>
        <p class="text-gray-500 mt-1">Daftar semua pengajuan pinjaman Anda</p>
      </div>
      <button
        @click="showForm = true"
        class="btn-primary flex items-center gap-2"
      >
        <Plus class="w-4 h-4" />
        Ajukan Pinjaman Baru
      </button>
    </div>

    <!-- Modal Form Pengajuan -->
    <div
      v-if="showForm"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
    >
      <div
        class="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div class="p-6">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-xl font-bold text-gray-800">
              Ajukan Pinjaman Baru
            </h2>
            <button
              @click="showForm = false"
              class="text-gray-400 hover:text-gray-600"
            >
              <X class="w-5 h-5" />
            </button>
          </div>

          <form @submit.prevent="submitLoan" class="space-y-5">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Jumlah Pinjaman <span class="text-red-500">*</span>
              </label>
              <div class="relative">
                <span
                  class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                  >Rp</span
                >
                <input
                  v-model="form.amount"
                  type="number"
                  class="input pl-10"
                  placeholder="Minimal 1.000.000"
                  required
                />
              </div>
              <p class="text-xs text-gray-500 mt-1">
                Minimal Rp 1.000.000, Maksimal Rp 500.000.000
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Tenor (Bulan) <span class="text-red-500">*</span>
              </label>
              <div class="grid grid-cols-5 gap-2">
                <button
                  v-for="tenor in [3, 6, 12, 24, 36]"
                  :key="tenor"
                  type="button"
                  @click="form.tenor_months = tenor"
                  :class="[
                    'py-2 rounded-lg border transition',
                    form.tenor_months === tenor
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300',
                  ]"
                >
                  {{ tenor }}
                </button>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Tujuan Pinjaman <span class="text-red-500">*</span>
              </label>
              <textarea
                v-model="form.purpose"
                rows="3"
                class="input"
                placeholder="Jelaskan tujuan pinjaman..."
                required
              ></textarea>
              <p class="text-xs text-gray-500 mt-1">Minimal 10 karakter</p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Deskripsi Jaminan <span class="text-red-500">*</span>
              </label>
              <textarea
                v-model="form.collateral_description"
                rows="3"
                class="input"
                placeholder="Jelaskan jaminan yang akan disertakan..."
                required
              ></textarea>
              <p class="text-xs text-gray-500 mt-1">Minimal 10 karakter</p>
            </div>

            <Alert v-if="formError" type="error" :message="formError" />

            <div class="flex gap-3 pt-4">
              <button
                type="button"
                @click="showForm = false"
                class="btn-secondary flex-1"
              >
                Batal
              </button>
              <button
                type="submit"
                :disabled="submitting"
                class="btn-primary flex-1"
              >
                {{ submitting ? "Memproses..." : "Ajukan Pinjaman" }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex justify-center py-12">
      <LoadingSpinner />
    </div>

    <!-- List Pengajuan -->
    <div v-else class="space-y-4">
      <div
        v-for="loan in loans"
        :key="loan.id"
        class="card hover:shadow-md transition"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div class="flex items-center gap-2 mb-2">
              <h3 class="font-semibold text-gray-800">
                Pinjaman #{{ loan.id }}
              </h3>
              <span
                class="px-2 py-1 rounded-full text-xs font-medium"
                :class="{
                  'bg-yellow-100 text-yellow-800': loan.status === 'submitted',
                  'bg-blue-100 text-blue-800': loan.status === 'verified',
                  'bg-green-100 text-green-800': loan.status === 'approved',
                  'bg-red-100 text-red-800': loan.status === 'rejected',
                  'bg-purple-100 text-purple-800': loan.status === 'disbursed',
                  'bg-indigo-100 text-indigo-800': loan.status === 'active',
                  'bg-gray-100 text-gray-800': loan.status === 'completed',
                }"
              >
                {{ getStatusLabel(loan.status) }}
              </span>
            </div>
            <p class="text-2xl font-bold text-gray-800">
              {{ formatMoney(loan.amount) }}
            </p>
            <p class="text-sm text-gray-500 mt-1">
              Tenor: {{ loan.tenor_months }} bulan
            </p>
            <p class="text-sm text-gray-600 mt-2 max-w-md">
              {{ loan.purpose }}
            </p>
            <p class="text-xs text-gray-400 mt-2">
              Diajukan: {{ formatDate(loan.submitted_at) }}
            </p>
          </div>

          <div class="text-right">
            <p class="text-sm text-gray-500">Cicilan per bulan</p>
            <p class="text-xl font-semibold text-gray-800">
              {{ formatMoney(loan.monthly_installment) }}
            </p>
            <p class="text-xs text-gray-400 mt-1">
              Total: {{ formatMoney(loan.total_repayment) }}
            </p>
          </div>
        </div>

        <div
          v-if="loan.status === 'rejected'"
          class="mt-3 pt-3 border-t border-gray-100"
        >
          <p class="text-sm text-red-600">
            ⚠️ Ditolak: {{ getRejectionReason(loan) }}
          </p>
        </div>

        <div
          v-if="loan.status === 'approved'"
          class="mt-3 pt-3 border-t border-gray-100"
        >
          <p class="text-sm text-blue-600">✓ Menunggu pencairan dana</p>
        </div>

        <div
          v-if="loan.status === 'disbursed' || loan.status === 'active'"
          class="mt-3 pt-3 border-t border-gray-100"
        >
          <router-link
            :to="`/pay/${loan.id}`"
            class="btn-primary inline-block text-sm px-4 py-2"
          >
            Bayar Cicilan
          </router-link>
        </div>
      </div>

      <div v-if="loans.length === 0 && !loading" class="text-center py-12">
        <p class="text-gray-500">Belum ada pengajuan pinjaman</p>
        <button @click="showForm = true" class="btn-primary mt-4">
          Ajukan Pinjaman Baru
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { Plus, X } from "lucide-vue-next";
import { loanAPI } from "../api";
import LoadingSpinner from "../components/LoadingSpinner.vue";
import Alert from "../components/Alert.vue";

const loans = ref([]);
const loading = ref(true);
const showForm = ref(false);
const submitting = ref(false);
const formError = ref("");

const form = ref({
  amount: "",
  tenor_months: 12,
  purpose: "",
  collateral_description: "",
});

const formatMoney = (value) => {
  if (!value) return "-";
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

const getStatusLabel = (status) => {
  const labels = {
    submitted: "Menunggu Verifikasi",
    verified: "Terverifikasi",
    approved: "Disetujui",
    rejected: "Ditolak",
    disbursed: "Dicairkan",
    active: "Aktif",
    completed: "Lunas",
  };
  return labels[status] || status;
};

const getRejectionReason = (loan) => {
  const approval = loan.approvals?.find((a) => a.action === "reject");
  return approval?.notes || "Tidak ada keterangan";
};

const submitLoan = async () => {
  // Validasi
  if (!form.value.amount || form.value.amount < 1000000) {
    formError.value = "Jumlah pinjaman minimal Rp 1.000.000";
    return;
  }
  if (form.value.amount > 500000000) {
    formError.value = "Jumlah pinjaman maksimal Rp 500.000.000";
    return;
  }
  if (!form.value.tenor_months) {
    formError.value = "Pilih tenor pinjaman";
    return;
  }
  if (!form.value.purpose || form.value.purpose.length < 10) {
    formError.value = "Tujuan pinjaman minimal 10 karakter";
    return;
  }
  if (
    !form.value.collateral_description ||
    form.value.collateral_description.length < 10
  ) {
    formError.value = "Deskripsi jaminan minimal 10 karakter";
    return;
  }

  submitting.value = true;
  formError.value = "";

  try {
    // Panggil API untuk submit loan
    const res = await loanAPI.createLoan(form.value);

    if (res.data.success) {
      showForm.value = false;
      // Reset form
      form.value = {
        amount: "",
        tenor_months: 12,
        purpose: "",
        collateral_description: "",
      };
      // Refresh list
      await loadLoans();
    } else {
      formError.value = res.data.message;
    }
  } catch (error) {
    formError.value =
      error.response?.data?.message || "Gagal mengajukan pinjaman";
  } finally {
    submitting.value = false;
  }
};

const loadLoans = async () => {
  loading.value = true;
  try {
    const res = await loanAPI.myLoans();
    loans.value = res.data.data || [];
  } catch (error) {
    console.error("Error loading loans:", error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadLoans();
});
</script>
