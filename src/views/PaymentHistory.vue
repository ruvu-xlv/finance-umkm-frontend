<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-gray-800">Riwayat Pembayaran</h1>
      <p class="text-gray-500 mt-1">
        Semua pembayaran yang pernah Anda lakukan
      </p>
    </div>

    <div v-if="loading" class="flex justify-center py-12">
      <LoadingSpinner />
    </div>

    <div v-else class="space-y-4">
      <div
        v-for="payment in payments"
        :key="payment.id"
        class="card hover:shadow-md transition"
      >
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div
              class="w-12 h-12 rounded-full flex items-center justify-center"
              :class="{
                'bg-green-100': payment.status === 'verified',
                'bg-yellow-100': payment.status === 'pending',
                'bg-red-100': payment.status === 'rejected',
              }"
            >
              <CheckCircle
                v-if="payment.status === 'verified'"
                class="w-6 h-6 text-green-600"
              />
              <Clock
                v-else-if="payment.status === 'pending'"
                class="w-6 h-6 text-yellow-600"
              />
              <XCircle v-else class="w-6 h-6 text-red-600" />
            </div>

            <div>
              <h3 class="font-semibold text-gray-800">
                {{
                  payment.installment_number
                    ? "Cicilan ke-" + payment.installment_number
                    : "Pembayaran"
                }}
              </h3>
              <p class="text-sm text-gray-500">
                {{ payment.paid_at_formatted }}
              </p>
            </div>
          </div>

          <div class="text-right">
            <p class="text-xl font-bold text-gray-800">
              {{ payment.amount_paid_formatted }}
            </p>
            <span
              class="inline-block px-2 py-1 rounded-full text-xs font-medium mt-1"
              :class="{
                'bg-green-100 text-green-800': payment.status === 'verified',
                'bg-yellow-100 text-yellow-800': payment.status === 'pending',
                'bg-red-100 text-red-800': payment.status === 'rejected',
              }"
            >
              {{ payment.status_label }}
            </span>
          </div>
        </div>

        <div
          v-if="payment.status === 'rejected' && payment.rejection_notes"
          class="mt-3 pt-3 border-t border-gray-100"
        >
          <div class="flex items-start gap-2 text-sm">
            <AlertCircle class="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
            <div>
              <span class="text-red-600 font-medium">Alasan ditolak:</span>
              <span class="text-gray-600 ml-1">{{
                payment.rejection_notes
              }}</span>
            </div>
          </div>
        </div>

        <div
          v-if="payment.status === 'verified' && payment.verified_at"
          class="mt-3 pt-3 border-t border-gray-100"
        >
          <p class="text-xs text-gray-500">
            Diverifikasi oleh:
            {{ payment.verifier?.full_name || "Petugas" }} pada
            {{ payment.verified_at_formatted }}
          </p>
        </div>

        <div
          v-if="payment.payment_proof_url && payment.status === 'rejected'"
          class="mt-3"
        >
          <a
            :href="payment.payment_proof_url"
            target="_blank"
            class="text-sm text-blue-600 hover:underline"
          >
            Lihat Bukti Transfer
          </a>
        </div>
      </div>

      <div v-if="payments.length === 0" class="text-center py-12">
        <History class="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p class="text-gray-500">Belum ada riwayat pembayaran</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import {
  CheckCircle,
  Clock,
  XCircle,
  AlertCircle,
  History,
} from "lucide-vue-next";
import { paymentAPI } from "../api";
import LoadingSpinner from "../components/LoadingSpinner.vue";

const payments = ref([]);
const loading = ref(true);

const loadHistory = async () => {
  loading.value = true;
  try {
    const res = await paymentAPI.getHistory();
    payments.value = res.data.data || [];
  } catch (error) {
    console.error("Error loading payment history:", error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadHistory();
});
</script>
