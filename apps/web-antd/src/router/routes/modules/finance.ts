import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:wallet',
      order: 3,
      title: '财务中心',
    },
    name: 'AggPayFinance',
    path: '/finance',
    children: [
      {
        component: () => import('#/views/aggpay/supplier-receipts/index.vue'),
        meta: {
          title: '供应商收款',
        },
        name: 'AggPaySupplierReceipts',
        path: '/finance/supplier-receipts',
      },
      {
        component: () => import('#/views/aggpay/merchant-settlements/index.vue'),
        meta: {
          title: '商户结算',
        },
        name: 'AggPayMerchantSettlements',
        path: '/finance/merchant-settlements',
      },
      {
        component: () => import('#/views/aggpay/supplier-statistics/index.vue'),
        meta: {
          title: '供应商统计',
        },
        name: 'AggPaySupplierStatistics',
        path: '/finance/supplier-statistics',
      },
      {
        component: () => import('#/views/aggpay/merchant-statistics/index.vue'),
        meta: {
          title: '商户统计',
        },
        name: 'AggPayMerchantStatistics',
        path: '/finance/merchant-statistics',
      },
    ],
  },
];

export default routes;
