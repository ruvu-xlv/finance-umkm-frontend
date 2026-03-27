<template>
  <div class="max-w-2xl mx-auto px-4 py-8">
    <div class="card">
      <div class="text-center mb-6">
        <div
          class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4"
        >
          <CreditCard class="w-8 h-8 text-blue-600" />
        </div>
        <h1 class="text-2xl font-bold text-gray-800">Bayar Cicilan</h1>
        <p class="text-gray-500 mt-1">
          Lengkapi form di bawah untuk melakukan pembayaran
        </p>
      </div>

      <div v-if="loading" class="flex justify-center py-12">
        <LoadingSpinner />
      </div>

      <template v-else>
        <!-- INFO CICILAN DARI SUMMARY -->
        <div class="bg-gray-50 rounded-lg p-4 mb-6">
          <div class="flex justify-between items-center">
            <div>
              <p class="text-sm text-gray-500">
                Cicilan ke-{{ nextPayment?.installment_number || "-" }}
              </p>
              <p class="text-2xl font-bold text-gray-800">
                {{ nextPayment?.amount || "-" }}
              </p>
              <p class="text-sm text-gray-500 mt-1">
                Jatuh tempo: {{ formatDate(nextPayment?.due_date) }}
              </p>
            </div>
            <div class="text-right">
              <p class="text-sm text-gray-500">Sisa Pinjaman</p>
              <p class="text-lg font-semibold">
                {{ summaryData?.total_sisa || "-" }}
              </p>
            </div>
          </div>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-5">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1"
              >Metode Pembayaran</label
            >
            <div class="grid grid-cols-2 gap-3">
              <button
                v-for="method in paymentMethods"
                :key="method.value"
                type="button"
                @click="form.payment_method = method.value"
                :class="[
                  'p-3 rounded-lg border-2 transition text-center',
                  form.payment_method === method.value
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300',
                ]"
              >
                <component :is="method.icon" class="w-5 h-5 mx-auto mb-1" />
                <span class="text-sm">{{ method.label }}</span>
              </button>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1"
              >Jumlah Pembayaran</label
            >
            <div class="relative">
              <span
                class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                >Rp</span
              >
              <input
                v-model="form.amount_paid"
                type="number"
                step="0.01"
                class="input pl-10"
                :placeholder="nextPayment?.amount"
                required
              />
            </div>
            <p class="text-xs text-gray-500 mt-1">
              * Minimal {{ nextPayment?.amount || "-" }}
            </p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1"
              >Referensi Transaksi (Opsional)</label
            >
            <input
              v-model="form.transaction_ref"
              type="text"
              class="input"
              placeholder="Contoh: TRX-001"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1"
              >Bukti Transfer</label
            >
            <input
              ref="fileInput"
              type="file"
              accept="image/*"
              @change="handleFileChange"
              class="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            <p class="text-xs text-gray-500 mt-1">Format: JPG, PNG (max 2MB)</p>
          </div>

          <Alert v-if="errorMessage" type="error" :message="errorMessage" />

          <button
            type="submit"
            :disabled="submitting"
            class="btn-primary w-full py-3"
          >
            {{ submitting ? "Memproses..." : "Bayar Sekarang" }}
          </button>
        </form>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  CreditCard,
  Banknote,
  QrCode,
  Landmark,
  Smartphone,
} from "lucide-vue-next";
import { paymentAPI } from "../api";
import Alert from "../components/Alert.vue";
import LoadingSpinner from "../components/LoadingSpinner.vue";

const route = useRoute();
const router = useRouter();
const loanId = route.params.loanId;

const summaryData = ref(null);
const nextPayment = ref(null);
const loading = ref(true);
const submitting = ref(false);
const errorMessage = ref("");
const selectedFile = ref(null);
const fileInput = ref(null);

const paymentMethods = [
  { value: "transfer", label: "Transfer Bank", icon: Banknote },
  { value: "qris", label: "QRIS", icon: QrCode },
  { value: "virtual_account", label: "Virtual Account", icon: Landmark },
  { value: "teller", label: "Teller / Cash", icon: Smartphone },
];

const form = ref({
  payment_method: "transfer",
  amount_paid: "",
  transaction_ref: "",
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

const handleFileChange = (event) => {
  const file = event.target.files[0];
  if (file) {
    if (file.size > 2 * 1024 * 1024) {
      errorMessage.value = "Ukuran file maksimal 2MB";
      fileInput.value.value = "";
      return;
    }
    if (!["image/jpeg", "image/png", "image/jpg"].includes(file.type)) {
      errorMessage.value = "Format file harus JPG atau PNG";
      fileInput.value.value = "";
      return;
    }
    selectedFile.value = file;
    errorMessage.value = "";
  }
};

const handleSubmit = async () => {
  if (!form.value.payment_method) {
    errorMessage.value = "Pilih metode pembayaran";
    return;
  }

  if (!form.value.amount_paid) {
    errorMessage.value = "Masukkan jumlah pembayaran";
    return;
  }

  // Ambil amount dari nextPayment (sudah berupa string dengan format Rp ...)
  const targetAmount = nextPayment.value?.amount
    ? parseFloat(
        nextPayment.value.amount.replace(/[^0-9,-]/g, "").replace(",", "."),
      )
    : 0;

  if (parseFloat(form.value.amount_paid) < targetAmount) {
    errorMessage.value = `Jumlah pembayaran minimal ${formatMoney(targetAmount)}`;
    return;
  }

  if (!selectedFile.value) {
    errorMessage.value = "Upload bukti transfer";
    return;
  }

  submitting.value = true;
  errorMessage.value = "";

  try {
    const data = {
      payment_method: form.value.payment_method,
      amount_paid: form.value.amount_paid,
      transaction_ref: form.value.transaction_ref || undefined,
      payment_proof_path: selectedFile.value,
    };

    const res = await paymentAPI.makePayment(loanId, data);

    if (res.data.success) {
      router.push("/payment-history");
    } else {
      errorMessage.value = res.data.message;
    }
  } catch (error) {
    console.error("Payment error:", error);
    errorMessage.value =
      error.response?.data?.message || "Gagal melakukan pembayaran";
  } finally {
    submitting.value = false;
  }
};

const loadData = async () => {
  loading.value = true;
  errorMessage.value = "";

  try {
    console.log("Loading summary for loanId:", loanId);

    // Ambil summary (sudah ada next_payment di dalamnya)
    const summaryRes = await paymentAPI.getSummary(loanId);
    console.log("Summary response:", summaryRes.data);

    if (summaryRes.data.success) {
      summaryData.value = summaryRes.data.data;

      // Ambil next_payment dari summary
      if (summaryData.value.next_payment) {
        nextPayment.value = summaryData.value.next_payment;
        // Set default amount_paid
        form.value.amount_paid = parseFloat(
          nextPayment.value.amount.replace(/[^0-9,-]/g, "").replace(",", "."),
        );
        console.log("Next payment:", nextPayment.value);
      } else {
        errorMessage.value = "Tidak ada cicilan yang perlu dibayar";
      }
    } else {
      errorMessage.value = summaryRes.data.message || "Gagal memuat ringkasan";
    }
  } catch (error) {
    console.error("Error loading payment data:", error);
    errorMessage.value =
      error.response?.data?.message || "Gagal memuat data pembayaran";
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadData();
});
</script>
