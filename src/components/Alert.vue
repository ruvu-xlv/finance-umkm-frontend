<template>
  <div
    :class="[
      'p-4 rounded-lg border',
      type === 'success'
        ? 'bg-green-50 border-green-200 text-green-800'
        : type === 'error'
          ? 'bg-red-50 border-red-200 text-red-800'
          : type === 'warning'
            ? 'bg-yellow-50 border-yellow-200 text-yellow-800'
            : 'bg-blue-50 border-blue-200 text-blue-800',
    ]"
  >
    <div class="flex items-start gap-3">
      <component :is="iconComponent" class="w-5 h-5 flex-shrink-0 mt-0.5" />
      <div class="flex-1">
        <p class="text-sm">{{ message }}</p>
      </div>
      <button
        v-if="dismissible"
        @click="$emit('dismiss')"
        class="text-gray-400 hover:text-gray-600"
      >
        <X class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { CheckCircle, AlertCircle, Info, X } from "lucide-vue-next";

const props = defineProps({
  type: {
    type: String,
    default: "info",
    validator: (value) =>
      ["success", "error", "warning", "info"].includes(value),
  },
  message: {
    type: String,
    required: true,
  },
  dismissible: {
    type: Boolean,
    default: false,
  },
});

defineEmits(["dismiss"]);

const iconComponent = computed(() => {
  switch (props.type) {
    case "success":
      return CheckCircle;
    case "error":
      return AlertCircle;
    case "warning":
      return AlertCircle;
    default:
      return Info;
  }
});
</script>
