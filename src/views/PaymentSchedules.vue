<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-gray-800">Jadwal Cicilan</h1>
      <p class="text-gray-500 mt-1">Daftar cicilan pinjaman Anda</p>
    </div>

    <div class="flex flex-wrap gap-2 mb-6">
      <button
        v-for="filter in filters"
        :key="filter.value"
        @click="
          activeFilter = filter.value;
          loadSchedules();
        "
        :class="[
          'px-4 py-2 rounded-lg transition',
          activeFilter === filter.value
            ? 'bg-blue-600 text-white'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200',
        ]"
      >
        {{ filter.label }}
      </button>
    </div>

    <div v-if="loading" class="flex justify-center py-12">
      <LoadingSpinner />
    </div>

    <div v-else class="space-y-4">
      <div
        v-for="schedule in schedules"
        :key="schedule.id"
        class="card hover:shadow-md transition"
      >
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div
              class="w-12 h-12 rounded-full flex items-center justify-center"
              :class="{
                'bg-green-100': schedule.is_paid,
                'bg-yellow-100': !schedule.is_paid && !isOverdue(schedule),
                'bg-red-100': isOverdue(schedule),
              }"
            >
              <CheckCircle
                v-if="schedule.is_paid"
                class="w-6 h-6 text-green-600"
              />
              <Clock
                v-else-if="!isOverdue(schedule)"
                class="w-6 h-6 text-yellow-600"
              />
              <AlertCircle v-else class="w-6 h-6 text-red-600" />
            </div>

            <div>
              <h3 class="font-semibold text-gray-800">
                {{ schedule.installment_label }}
              </h3>
              <p class="text-sm text-gray-500">
                {{ schedule.due_date_formatted }}
              </p>
            </div>
          </div>

          <div class="text-right">
            <p class="text-xl font-bold text-gray-800">
              {{ schedule.amount_formatted }}
            </p>
            <span
              class="inline-block px-2 py-1 rounded-full text-xs font-medium mt-1"
              :class="{
                'bg-green-100 text-green-800': schedule.is_paid,
                'bg-yellow-100 text-yellow-800':
                  !schedule.is_paid && !isOverdue(schedule),
                'bg-red-100 text-red-800': isOverdue(schedule),
              }"
            >
              {{ schedule.status }}
            </span>
          </div>

          <router-link
            v-if="!schedule.is_paid && schedule.loan_status === 'disbursed'"
            :to="`/pay/${schedule.loan_id}`"
            class="btn-primary px-6 py-2 text-sm"
          >
            Bayar
          </router-link>
        </div>

        <div
          v-if="schedule.payment && schedule.payment.status === 'rejected'"
          class="mt-3 pt-3 border-t border-gray-100"
        >
          <div class="flex items-start gap-2 text-sm">
            <AlertCircle class="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
            <div>
              <span class="text-red-600 font-medium">Ditolak:</span>
              <span class="text-gray-600 ml-1">{{
                schedule.payment.rejection_notes
              }}</span>
            </div>
          </div>
        </div>
      </div>

      <div v-if="schedules.length === 0" class="text-center py-12">
        <Calendar class="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p class="text-gray-500">Tidak ada jadwal cicilan</p>
        <p class="text-sm text-gray-400">Belum ada pinjaman yang disetujui</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { CheckCircle, Clock, AlertCircle, Calendar } from "lucide-vue-next";
import { paymentAPI } from "../api";
import LoadingSpinner from "../components/LoadingSpinner.vue";

const schedules = ref([]);
const activeFilter = ref("unpaid");
const loading = ref(true);

const filters = [
  { label: "Semua", value: "all" },
  { label: "Belum Dibayar", value: "unpaid" },
  { label: "Lunas", value: "paid" },
  { label: "Terlambat", value: "overdue" },
];

const isOverdue = (schedule) => {
  return !schedule.is_paid && new Date(schedule.due_date) < new Date();
};

const loadSchedules = async () => {
  loading.value = true;
  try {
    const res = await paymentAPI.getSchedules({
      payment_status: activeFilter.value,
    });
    schedules.value = res.data.data || [];
  } catch (error) {
    console.error("Error loading schedules:", error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadSchedules();
});
</script>
