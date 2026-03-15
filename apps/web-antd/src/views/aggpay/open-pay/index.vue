<script lang="ts" setup>
import { reactive, ref } from 'vue';

import { Page } from '@vben/common-ui';

import { Button, Card, Form, Input, InputNumber, Space } from 'ant-design-vue';

import { createOpenPayOrder, queryOpenPayOrder } from '#/api';
import type { AggPayApi } from '#/api/aggpay';
import {
  formatAmount,
  formatDateTime,
  getStatusColor,
  getStatusText,
} from '#/views/aggpay/shared';

const creating = ref(false);
const querying = ref(false);
const createResult = ref<AggPayApi.OpenPayCreateResult>();
const queryResult = ref<AggPayApi.OpenPayQueryResult>();

const createForm = reactive<AggPayApi.OpenPayCreatePayload>({
  aggregate_channel_code: '',
  amount: 0,
  merchant_account: '',
  merchant_order_no: '',
  notify_url: '',
  return_url: '',
  sign: '',
});

const queryForm = reactive<AggPayApi.OpenPayQueryPayload>({
  merchant_account: '',
  merchant_order_no: '',
  order_no: '',
  sign: '',
});

async function handleCreate() {
  creating.value = true;
  try {
    createResult.value = await createOpenPayOrder({
      ...createForm,
      amount: Number(createForm.amount),
      notify_url: createForm.notify_url || undefined,
      return_url: createForm.return_url || undefined,
    });
  } finally {
    creating.value = false;
  }
}

async function handleQuery() {
  querying.value = true;
  try {
    queryResult.value = await queryOpenPayOrder({
      merchant_account: queryForm.merchant_account,
      merchant_order_no: queryForm.merchant_order_no || undefined,
      order_no: queryForm.order_no || undefined,
      sign: queryForm.sign,
    });
  } finally {
    querying.value = false;
  }
}
</script>

<template>
  <Page auto-content-height>
    <Space direction="vertical" style="display: flex" :size="16">
      <Card :bordered="false" title="开放支付接口调试">
        <p class="m-0 text-sm text-gray-500">
          签名规则：参数按键名升序、排除空值和 `sign`、最后追加 `key=商户密钥` 后做 `MD5` 大写。
        </p>
      </Card>

      <Card :bordered="false" title="创建支付订单">
        <Form layout="vertical">
          <Form.Item label="商户账号" required>
            <Input v-model:value="createForm.merchant_account" />
          </Form.Item>
          <Form.Item label="商户订单号" required>
            <Input v-model:value="createForm.merchant_order_no" />
          </Form.Item>
          <Form.Item label="自建通道编码" required>
            <Input v-model:value="createForm.aggregate_channel_code" />
          </Form.Item>
          <Form.Item label="订单金额" required>
            <InputNumber v-model:value="createForm.amount" style="width: 100%" :min="0.01" />
          </Form.Item>
          <Form.Item label="异步通知地址">
            <Input v-model:value="createForm.notify_url" />
          </Form.Item>
          <Form.Item label="同步跳转地址">
            <Input v-model:value="createForm.return_url" />
          </Form.Item>
          <Form.Item label="签名" required>
            <Input v-model:value="createForm.sign" />
          </Form.Item>
          <Button type="primary" :loading="creating" @click="handleCreate">调用创建接口</Button>
        </Form>

        <div v-if="createResult" class="mt-4 grid gap-2 rounded border border-gray-200 p-4 text-sm">
          <div><strong>平台订单号：</strong>{{ createResult.order_no }}</div>
          <div><strong>商户订单号：</strong>{{ createResult.merchant_order_no }}</div>
          <div><strong>金额：</strong>{{ formatAmount(createResult.amount) }}</div>
          <div><strong>商户手续费：</strong>{{ formatAmount(createResult.merchant_fee) }}</div>
          <div>
            <strong>状态：</strong>
            <span :style="{ color: getStatusColor(createResult.status) }">
              {{ getStatusText(createResult.status) }}
            </span>
          </div>
        </div>
      </Card>

      <Card :bordered="false" title="查询支付订单">
        <Form layout="vertical">
          <Form.Item label="商户账号" required>
            <Input v-model:value="queryForm.merchant_account" />
          </Form.Item>
          <Form.Item label="商户订单号">
            <Input v-model:value="queryForm.merchant_order_no" />
          </Form.Item>
          <Form.Item label="平台订单号">
            <Input v-model:value="queryForm.order_no" />
          </Form.Item>
          <Form.Item label="签名" required>
            <Input v-model:value="queryForm.sign" />
          </Form.Item>
          <Button type="primary" :loading="querying" @click="handleQuery">调用查询接口</Button>
        </Form>

        <div v-if="queryResult" class="mt-4 grid gap-2 rounded border border-gray-200 p-4 text-sm">
          <div><strong>平台订单号：</strong>{{ queryResult.order_no }}</div>
          <div><strong>商户订单号：</strong>{{ queryResult.merchant_order_no }}</div>
          <div><strong>金额：</strong>{{ formatAmount(queryResult.amount) }}</div>
          <div><strong>订单状态：</strong>{{ getStatusText(queryResult.status) }}</div>
          <div><strong>通知状态：</strong>{{ getStatusText(queryResult.notify_status) }}</div>
          <div><strong>支付时间：</strong>{{ formatDateTime(queryResult.paid_at) }}</div>
        </div>
      </Card>
    </Space>
  </Page>
</template>
