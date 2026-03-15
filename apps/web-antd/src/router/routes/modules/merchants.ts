import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:building-2',
      order: 2,
      title: '商户中心',
    },
    name: 'AggPayMerchantCenter',
    path: '/merchant-center',
    children: [
      {
        component: () => import('#/views/aggpay/merchants/index.vue'),
        meta: {
          title: '商户管理',
        },
        name: 'AggPayMerchants',
        path: '/merchant-center/merchants',
      },
      {
        component: () => import('#/views/aggpay/open-pay/index.vue'),
        meta: {
          title: '开放支付调试',
        },
        name: 'AggPayOpenPay',
        path: '/merchant-center/open-pay',
      },
    ],
  },
];

export default routes;
