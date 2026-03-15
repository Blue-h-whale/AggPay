import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:network',
      order: 1,
      title: '通道管理',
    },
    name: 'AggPayChannels',
    path: '/channels',
    children: [
      {
        component: () => import('#/views/aggpay/suppliers/index.vue'),
        meta: {
          title: '供应商管理',
        },
        name: 'AggPaySuppliers',
        path: '/channels/suppliers',
      },
      {
        component: () => import('#/views/aggpay/channel-types/index.vue'),
        meta: {
          title: '通道类型',
        },
        name: 'AggPayChannelTypes',
        path: '/channels/channel-types',
      },
      {
        component: () => import('#/views/aggpay/third-party-channels/index.vue'),
        meta: {
          title: '三方通道',
        },
        name: 'AggPayThirdPartyChannels',
        path: '/channels/third-party-channels',
      },
      {
        component: () => import('#/views/aggpay/aggregate-channels/index.vue'),
        meta: {
          title: '自建通道',
        },
        name: 'AggPayAggregateChannels',
        path: '/channels/aggregate-channels',
      },
    ],
  },
];

export default routes;
