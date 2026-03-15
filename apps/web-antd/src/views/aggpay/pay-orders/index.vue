<script lang="ts" setup>
import { onMounted, reactive, ref } from 'vue';

import { Page } from '@vben/common-ui';

import { Button, Card, DatePicker, Form, Input, Modal, Select, Space, Table, Tag } from 'ant-design-vue';
import type { TableColumnsType } from 'ant-design-vue';

import {
  getMerchantOptions,
  getPayOrder,
  listPayOrders,
  manualReissuePayOrder,
} from '#/api';
import type { AggPayApi } from '#/api/aggpay';
import { formatAmount, formatDateRange, formatDateTime, getStatusColor, getStatusText, notifyStatusOptions, orderStatusOptions } from '#/views/aggpay/shared';

const loading = ref(false);
const detailOpen = ref(false);
const reissueOpen = ref(false);
const detailLoading = ref(false);
const actionLoading = ref(false);
const dataSource = ref<AggPayApi.PayOrder[]>([]);
const merchantOptions = ref<AggPayApi.OptionItem[]>([]);
const currentOrder = ref<AggPayApi.PayOrder>();
const currentOrderId = ref<number>();
const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
});

const searchForm = reactive({
  keyword: '',
  merchant_id: undefined as number | undefined,
  notify_status: undefined as AggPayApi.NotifyStatus | undefined,
  range: undefined as any,
  status: undefined as AggPayApi.OrderStatus | undefined,
});

const reissueForm = reactive({
  remark: '',
});

const columns: TableColumnsType<AggPayApi.PayOrder> = [
  { dataIndex: 'order_no', title: '平台订单号', width: 200 },
  { dataIndex: 'merchant_order_no', title: '商户订单号', width: 180 },
  { dataIndex: 'merchant', title: '商户', width: 160 },
  { dataIndex: 'amount', title: '订单金额', width: 120 },
  { dataIndex: 'status', title: '订单状态', width: 120 },
  { dataIndex: 'notify_status', title: '通知状态', width: 120 },
  { dataIndex: 'created_at', title: '创建时间', width: 180 },
  { dataIndex: 'action', fixed: 'right', title: '操作', width: 180 },
];

async function loadBaseOptions() {
  merchantOptions.value = await getMerchantOptions();
}

async function loadData() {
  loading.value = true;
  try {
    const result = await listPayOrders({
      keyword: searchForm.keyword || undefined,
      merchant_id: searchForm.merchant_id,
      notify_status: searchForm.notify_status,
      page: pagination.current,
      per_page: pagination.pageSize,
      status: searchForm.status,
      ...formatDateRange(searchForm.range),
    });
    dataSource.value = result.items;
    pagination.total = result.total;
  } finally {
    loading.value = false;
  }
}

async function openDetail(record: Record<string, any>) {
  detailLoading.value = true;
  try {
    currentOrder.value = await getPayOrder(record.id);
    detailOpen.value = true;
  } finally {
    detailLoading.value = false;
  }
}

function openReissue(record: Record<string, any>) {
  currentOrderId.value = record.id;
  reissueForm.remark = record.remark ?? '';
  reissueOpen.value = true;
}

async function handleReissue() {
  if (!currentOrderId.value) {
    return;
  }
  actionLoading.value = true;
  try {
    await manualReissuePayOrder(currentOrderId.value, reissueForm.remark);
    reissueOpen.value = false;
    await loadData();
  } finally {
    actionLoading.value = false;
  }
}

function handleTableChange(page: { current?: number; pageSize?: number }) {
  pagination.current = page.current ?? 1;
  pagination.pageSize = page.pageSize ?? 10;
  loadData();
}

function handleSearch() {
  pagination.current = 1;
  loadData();
}

onMounted(async () => {
  await loadBaseOptions();
  await loadData();
});
</script>

<template>
  <Page auto-content-height>
    <Space direction="vertical" style="display: flex" :size="16">
      <Card :bordered="false" title="订单报表">
        <Form layout="inline">
          <Form.Item label="关键字">
            <Input
              v-model:value="searchForm.keyword"
              allow-clear
              placeholder="平台单号/商户单号/通道单号"
              @press-enter="handleSearch"
            />
          </Form.Item>
          <Form.Item label="商户">
            <Select
              v-model:value="searchForm.merchant_id"
              allow-clear
              style="width: 220px"
              :options="merchantOptions"
            />
          </Form.Item>
          <Form.Item label="订单状态">
            <Select
              v-model:value="searchForm.status"
              allow-clear
              style="width: 160px"
              :options="orderStatusOptions"
            />
          </Form.Item>
          <Form.Item label="通知状态">
            <Select
              v-model:value="searchForm.notify_status"
              allow-clear
              style="width: 160px"
              :options="notifyStatusOptions"
            />
          </Form.Item>
          <Form.Item label="时间范围">
            <DatePicker.RangePicker v-model:value="searchForm.range" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" @click="handleSearch">查询</Button>
          </Form.Item>
        </Form>
      </Card>

      <Card :bordered="false">
        <Table
          :columns="columns"
          :data-source="dataSource"
          :loading="loading"
          :pagination="pagination"
          row-key="id"
          :scroll="{ x: 1500 }"
          @change="handleTableChange"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.dataIndex === 'merchant'">
              {{ record.merchant?.name ?? '-' }}
            </template>
            <template v-else-if="column.dataIndex === 'amount'">
              {{ formatAmount(record.amount) }}
            </template>
            <template v-else-if="column.dataIndex === 'status'">
              <Tag :color="getStatusColor(record.status)">{{ getStatusText(record.status) }}</Tag>
            </template>
            <template v-else-if="column.dataIndex === 'notify_status'">
              <Tag :color="getStatusColor(record.notify_status)">
                {{ getStatusText(record.notify_status) }}
              </Tag>
            </template>
            <template v-else-if="column.dataIndex === 'created_at'">
              {{ formatDateTime(record.created_at) }}
            </template>
            <template v-else-if="column.dataIndex === 'action'">
              <Space>
                <Button type="link" size="small" @click="openDetail(record)">详情</Button>
                <Button type="link" size="small" @click="openReissue(record)">手工补单</Button>
              </Space>
            </template>
          </template>
        </Table>
      </Card>
    </Space>

    <Modal
      v-model:open="detailOpen"
      width="980px"
      :footer="null"
      title="订单详情"
      destroy-on-close
    >
      <Card :loading="detailLoading" :bordered="false">
        <div class="grid grid-cols-2 gap-3 rounded border border-gray-200 p-4 text-sm">
          <div><strong>平台订单号：</strong>{{ currentOrder?.order_no ?? '-' }}</div>
          <div><strong>商户订单号：</strong>{{ currentOrder?.merchant_order_no ?? '-' }}</div>
          <div><strong>金额：</strong>{{ formatAmount(currentOrder?.amount) }}</div>
          <div>
            <strong>订单状态：</strong>
            <Tag :color="getStatusColor(currentOrder?.status)">
              {{ getStatusText(currentOrder?.status) }}
            </Tag>
          </div>
          <div>
            <strong>通知状态：</strong>
            <Tag :color="getStatusColor(currentOrder?.notify_status)">
              {{ getStatusText(currentOrder?.notify_status) }}
            </Tag>
          </div>
          <div><strong>支付时间：</strong>{{ formatDateTime(currentOrder?.paid_at) }}</div>
          <div><strong>商户：</strong>{{ currentOrder?.merchant?.name ?? '-' }}</div>
          <div><strong>自建通道：</strong>{{ currentOrder?.aggregateChannel?.name ?? '-' }}</div>
          <div><strong>三方通道：</strong>{{ currentOrder?.thirdPartyChannel?.name ?? '-' }}</div>
          <div><strong>通道类型：</strong>{{ currentOrder?.channelType?.name ?? '-' }}</div>
          <div><strong>商户手续费：</strong>{{ formatAmount(currentOrder?.merchant_fee) }}</div>
          <div><strong>平台利润：</strong>{{ formatAmount(currentOrder?.platform_profit) }}</div>
          <div class="col-span-2"><strong>通知地址：</strong>{{ currentOrder?.notify_url ?? '-' }}</div>
          <div class="col-span-2"><strong>备注：</strong>{{ currentOrder?.remark ?? '-' }}</div>
        </div>

        <div class="mt-4">
          <h4 class="mb-3 text-base font-medium">订单日志</h4>
          <Table
            :columns="[
              { dataIndex: 'event_type', title: '事件', width: 160 },
              { dataIndex: 'message', title: '说明' },
              { dataIndex: 'created_at', title: '时间', width: 180 },
            ]"
            :data-source="currentOrder?.logs ?? []"
            :pagination="false"
            row-key="id"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.dataIndex === 'created_at'">
                {{ formatDateTime(record.created_at) }}
              </template>
            </template>
          </Table>
        </div>
      </Card>
    </Modal>

    <Modal
      v-model:open="reissueOpen"
      :confirm-loading="actionLoading"
      title="手工补单"
      destroy-on-close
      @ok="handleReissue"
    >
      <Form layout="vertical">
        <Form.Item label="补单备注">
          <Input.TextArea v-model:value="reissueForm.remark" :rows="4" />
        </Form.Item>
      </Form>
    </Modal>
  </Page>
</template>
