<script lang="ts" setup>
import { onMounted, ref } from 'vue';

import { Page } from '@vben/common-ui';

import { Button, Card, Col, Row, Space, Statistic } from 'ant-design-vue';

import { getDashboardOverview } from '#/api';
import type { AggPayApi } from '#/api/aggpay';

const loading = ref(false);
const overview = ref<AggPayApi.DashboardOverview>({
  aggregate_channel_count: 0,
  merchant_count: 0,
  supplier_count: 0,
  today_order_count: 0,
  today_success_amount: '0.00',
  today_success_rate: 0,
});

async function loadOverview() {
  loading.value = true;
  try {
    overview.value = await getDashboardOverview();
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  loadOverview();
});
</script>

<template>
  <Page auto-content-height>
    <Space direction="vertical" style="display: flex" :size="16">
      <Card :bordered="false" :loading="loading">
        <div class="flex items-center justify-between gap-4">
          <div>
            <h2 class="m-0 text-lg font-semibold">AggPay 首页概览</h2>
            <p class="m-0 mt-2 text-sm text-gray-500">
              对接后端 `dashboard/overview` 数据。
            </p>
          </div>
          <Button type="primary" @click="loadOverview">刷新数据</Button>
        </div>
      </Card>

      <Row :gutter="[16, 16]">
        <Col :span="8">
          <Card :bordered="false">
            <Statistic title="今日订单数" :value="overview.today_order_count" />
          </Card>
        </Col>
        <Col :span="8">
          <Card :bordered="false">
            <Statistic title="今日成功金额" :value="overview.today_success_amount" />
          </Card>
        </Col>
        <Col :span="8">
          <Card :bordered="false">
            <Statistic title="今日成功率" suffix="%" :value="overview.today_success_rate" />
          </Card>
        </Col>
        <Col :span="8">
          <Card :bordered="false">
            <Statistic title="商户数" :value="overview.merchant_count" />
          </Card>
        </Col>
        <Col :span="8">
          <Card :bordered="false">
            <Statistic title="供应商数" :value="overview.supplier_count" />
          </Card>
        </Col>
        <Col :span="8">
          <Card :bordered="false">
            <Statistic title="自建通道数" :value="overview.aggregate_channel_count" />
          </Card>
        </Col>
      </Row>
    </Space>
  </Page>
</template>
