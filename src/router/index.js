import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "../stores/auth";

const routes = [
  {
    path: "/login",
    name: "Login",
    component: () => import("../views/Login.vue"),
    meta: { requiresGuest: true },
  },
  {
    path: "/",
    name: "Dashboard",
    component: () => import("../views/Dashboard.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/my-loans",
    name: "MyLoans",
    component: () => import("../views/MyLoans.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/payment-schedules",
    name: "PaymentSchedules",
    component: () => import("../views/PaymentSchedules.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/payment-history",
    name: "PaymentHistory",
    component: () => import("../views/PaymentHistory.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/pay/:loanId",
    name: "PaymentForm",
    component: () => import("../views/PaymentForm.vue"),
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition;
    return { top: 0 };
  },
});

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next("/login");
  } else if (to.meta.requiresGuest && authStore.isAuthenticated) {
    next("/");
  } else {
    next();
  }
});

export default router;
