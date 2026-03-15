import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:file-chart-column',
      order: 4,
      title: '订单中心',
    },
    name: 'AggPayReports',
    path: '/reports',
    children: [
      {
        component: () => import('#/views/aggpay/pay-orders/index.vue'),
        meta: {
          title: '订单报表',
        },
        name: 'AggPayPayOrders',
        path: '/reports/pay-orders',
      },
    ],
  },
];

export default routes;
