import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:layout-dashboard',
      order: -1,
      title: '仪表盘',
    },
    name: 'Dashboard',
    path: '/dashboard',
    children: [
      {
        name: 'DashboardOverviewLegacy',
        path: '/analytics',
        component: () => import('#/views/dashboard/overview/index.vue'),
        meta: {
          hideInMenu: true,
          title: '首页概览',
        },
      },
      {
        name: 'DashboardOverview',
        path: '/dashboard/overview',
        component: () => import('#/views/dashboard/overview/index.vue'),
        meta: {
          affixTab: true,
          icon: 'lucide:chart-column',
          title: '首页概览',
        },
      },
    ],
  },
];

export default routes;
