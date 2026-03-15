<script lang="ts" setup>
import { onMounted, reactive, ref } from 'vue';

import { Page } from '@vben/common-ui';

import { Button, Card, Form, Input, InputNumber, Modal, Popconfirm, Select, Space, Table, Tag, message } from 'ant-design-vue';
import type { TableColumnsType } from 'ant-design-vue';

import {
  assignMerchantChannels,
  createMerchant,
  deleteMerchant,
  getAggregateChannelOptions,
  getMerchant,
  listMerchantOrders,
  listMerchants,
  updateMerchant,
} from '#/api';
import type { AggPayApi } from '#/api/aggpay';
import { formatAmount, formatDateTime, getStatusColor, getStatusText, orderStatusOptions, statusOptions } from '#/views/aggpay/shared';

const loading = ref(false);
const submitting = ref(false);
const assignSubmitting = ref(false);
const modalOpen = ref(false);
const assignOpen = ref(false);
const ordersOpen = ref(false);
const editingId = ref<number>();
const assigningId = ref<number>();
const orderMerchantId = ref<number>();
const ordersMerchantName = ref('');
const dataSource = ref<AggPayApi.Merchant[]>([]);
const orderDataSource = ref<AggPayApi.PayOrder[]>([]);
const aggregateOptions = ref<AggPayApi.OptionItem[]>([]);
const selectedAggregateIds = ref<number[]>([]);
const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
});
const orderPagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
});

const searchForm = reactive({
  keyword: '',
  status: undefined as AggPayApi.Status | undefined,
});

const editForm = reactive({
  account: '',
  balance: 0,
  code: '',
  contact_name: '',
  contact_phone: '',
  industry: '',
  name: '',
  remark: '',
  secret_key: '',
  settlement_amount: 0,
  status: 'enabled' as AggPayApi.Status,
});

const assignMap = reactive<
  Record<number, { merchant_rate: number; status: AggPayApi.Status }>
>({});

const columns: TableColumnsType<AggPayApi.Merchant> = [
  { dataIndex: 'id', title: 'ID', width: 80 },
  { dataIndex: 'code', title: '编码', width: 120 },
  { dataIndex: 'name', title: '名称', width: 160 },
  { dataIndex: 'account', title: '账号', width: 160 },
  { dataIndex: 'industry', title: '行业', width: 120 },
  { dataIndex: 'balance', title: '余额', width: 120 },
  { dataIndex: 'settlement_amount', title: '应结算金额', width: 140 },
  { dataIndex: 'status', title: '状态', width: 100 },
  { dataIndex: 'updated_at', title: '更新时间', width: 180 },
  { dataIndex: 'action', fixed: 'right', title: '操作', width: 320 },
];

const assignColumns: TableColumnsType<{ label: string; value: number | string }> =
  [
    { dataIndex: 'label', title: '自建通道', width: 260 },
    { dataIndex: 'merchant_rate', title: '商户费率', width: 180 },
    { dataIndex: 'status', title: '状态', width: 140 },
  ];

const orderColumns: TableColumnsType<AggPayApi.PayOrder> = [
  { dataIndex: 'order_no', title: '平台订单号', width: 200 },
  { dataIndex: 'merchant_order_no', title: '商户订单号', width: 180 },
  { dataIndex: 'amount', title: '金额', width: 120 },
  { dataIndex: 'status', title: '状态', width: 100 },
  { dataIndex: 'notify_status', title: '通知状态', width: 120 },
  { dataIndex: 'created_at', title: '创建时间', width: 180 },
];

function resetEditForm() {
  editingId.value = undefined;
  editForm.account = '';
  editForm.balance = 0;
  editForm.code = '';
  editForm.contact_name = '';
  editForm.contact_phone = '';
  editForm.industry = '';
  editForm.name = '';
  editForm.remark = '';
  editForm.secret_key = '';
  editForm.settlement_amount = 0;
  editForm.status = 'enabled';
}

function resetAssignState() {
  assigningId.value = undefined;
  selectedAggregateIds.value = [];
  Object.keys(assignMap).forEach((key) => {
    delete assignMap[Number(key)];
  });
}

async function loadAggregateOptions() {
  aggregateOptions.value = await getAggregateChannelOptions();
}

async function loadData() {
  loading.value = true;
  try {
    const result = await listMerchants({
      keyword: searchForm.keyword || undefined,
      page: pagination.current,
      per_page: pagination.pageSize,
      status: searchForm.status,
    });
    dataSource.value = result.items;
    pagination.total = result.total;
  } finally {
    loading.value = false;
  }
}

async function loadMerchantOrders() {
  if (!orderMerchantId.value) {
    return;
  }
  const result = await listMerchantOrders(orderMerchantId.value, {
    page: orderPagination.current,
    per_page: orderPagination.pageSize,
  });
  orderDataSource.value = result.items;
  orderPagination.total = result.total;
}

function openCreate() {
  resetEditForm();
  modalOpen.value = true;
}

async function openEdit(record: Record<string, any>) {
  const detail = await getMerchant(record.id);
  editingId.value = detail.id;
  editForm.account = detail.account;
  editForm.balance = Number(detail.balance ?? 0);
  editForm.code = detail.code;
  editForm.contact_name = detail.contact_name ?? '';
  editForm.contact_phone = detail.contact_phone ?? '';
  editForm.industry = detail.industry ?? '';
  editForm.name = detail.name;
  editForm.remark = detail.remark ?? '';
  editForm.secret_key = '';
  editForm.settlement_amount = Number(detail.settlement_amount ?? 0);
  editForm.status = detail.status;
  modalOpen.value = true;
}

async function openAssign(record: Record<string, any>) {
  resetAssignState();
  assigningId.value = record.id;
  if (aggregateOptions.value.length === 0) {
    await loadAggregateOptions();
  }
  const detail = await getMerchant(record.id);
  (detail.aggregate_channels ?? []).forEach((item) => {
    selectedAggregateIds.value.push(item.id);
    assignMap[item.id] = {
      merchant_rate: Number(item.pivot?.merchant_rate ?? item.rate ?? 0),
      status: item.pivot?.status ?? 'enabled',
    };
  });
  assignOpen.value = true;
}

async function openOrders(record: Record<string, any>) {
  orderMerchantId.value = record.id;
  ordersMerchantName.value = record.name;
  orderPagination.current = 1;
  await loadMerchantOrders();
  ordersOpen.value = true;
}

async function handleSubmit() {
  submitting.value = true;
  try {
    const payload = {
      account: editForm.account,
      balance: Number(editForm.balance),
      code: editForm.code,
      contact_name: editForm.contact_name,
      contact_phone: editForm.contact_phone,
      industry: editForm.industry,
      name: editForm.name,
      remark: editForm.remark,
      secret_key: editForm.secret_key || undefined,
      settlement_amount: Number(editForm.settlement_amount),
      status: editForm.status,
    };
    if (editingId.value) {
      await updateMerchant(editingId.value, payload);
      message.success('商户更新成功');
    } else {
      await createMerchant(payload);
      message.success('商户创建成功');
    }
    modalOpen.value = false;
    await loadData();
  } finally {
    submitting.value = false;
  }
}

async function handleAssignSubmit() {
  if (!assigningId.value) {
    return;
  }
  assignSubmitting.value = true;
  try {
    await assignMerchantChannels(
      assigningId.value,
      selectedAggregateIds.value.map((id) => ({
        aggregate_channel_id: id,
        merchant_rate: assignMap[id]?.merchant_rate ?? 0,
        status: assignMap[id]?.status ?? 'enabled',
      })),
    );
    message.success('商户通道分配成功');
    assignOpen.value = false;
    await loadData();
  } finally {
    assignSubmitting.value = false;
  }
}

async function handleDelete(record: Record<string, any>) {
  await deleteMerchant(record.id);
  message.success(`已删除商户 ${record.name}`);
  await loadData();
}

function handleAssignSelectionChange(keys: Array<number | string>) {
  selectedAggregateIds.value = keys.map((item) => Number(item));
  selectedAggregateIds.value.forEach((id) => {
    if (!assignMap[id]) {
      assignMap[id] = {
        merchant_rate: 0,
        status: 'enabled',
      };
    }
  });
}

function handleTableChange(page: { current?: number; pageSize?: number }) {
  pagination.current = page.current ?? 1;
  pagination.pageSize = page.pageSize ?? 10;
  loadData();
}

function handleOrdersTableChange(page: { current?: number; pageSize?: number }) {
  orderPagination.current = page.current ?? 1;
  orderPagination.pageSize = page.pageSize ?? 10;
  loadMerchantOrders();
}

function handleSearch() {
  pagination.current = 1;
  loadData();
}

onMounted(async () => {
  await loadData();
});
</script>

<template>
  <Page auto-content-height>
    <Space direction="vertical" style="display: flex" :size="16">
      <Card :bordered="false" title="商户管理">
        <Form layout="inline">
          <Form.Item label="关键字">
            <Input
              v-model:value="searchForm.keyword"
              allow-clear
              placeholder="编码/名称/账号"
              @press-enter="handleSearch"
            />
          </Form.Item>
          <Form.Item label="状态">
            <Select
              v-model:value="searchForm.status"
              allow-clear
              style="width: 140px"
              :options="statusOptions"
            />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" @click="handleSearch">查询</Button>
              <Button @click="openCreate">新增商户</Button>
            </Space>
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
          :scroll="{ x: 1700 }"
          @change="handleTableChange"
        >
          <template #bodyCell="{ column, record }">
            <template
              v-if="column.dataIndex === 'balance' || column.dataIndex === 'settlement_amount'"
            >
              {{ formatAmount(record[column.dataIndex]) }}
            </template>
            <template v-else-if="column.dataIndex === 'status'">
              <Tag :color="getStatusColor(record.status)">{{ getStatusText(record.status) }}</Tag>
            </template>
            <template v-else-if="column.dataIndex === 'action'">
              <Space>
                <Button type="link" size="small" @click="openAssign(record)">分配通道</Button>
                <Button type="link" size="small" @click="openOrders(record)">订单</Button>
                <Button type="link" size="small" @click="openEdit(record)">编辑</Button>
                <Popconfirm title="确认删除该商户？" @confirm="handleDelete(record)">
                  <Button danger type="link" size="small">删除</Button>
                </Popconfirm>
              </Space>
            </template>
          </template>
        </Table>
      </Card>
    </Space>

    <Modal
      v-model:open="modalOpen"
      width="720px"
      :confirm-loading="submitting"
      :title="editingId ? '编辑商户' : '新增商户'"
      destroy-on-close
      @ok="handleSubmit"
    >
      <Form layout="vertical">
        <Form.Item label="编码" required>
          <Input v-model:value="editForm.code" />
        </Form.Item>
        <Form.Item label="名称" required>
          <Input v-model:value="editForm.name" />
        </Form.Item>
        <Form.Item label="账号" required>
          <Input v-model:value="editForm.account" />
        </Form.Item>
        <Form.Item label="密钥">
          <Input
            v-model:value="editForm.secret_key"
            placeholder="为空时后端自动生成；编辑时留空表示不修改"
          />
        </Form.Item>
        <Form.Item label="行业">
          <Input v-model:value="editForm.industry" />
        </Form.Item>
        <Form.Item label="联系人">
          <Input v-model:value="editForm.contact_name" />
        </Form.Item>
        <Form.Item label="联系电话">
          <Input v-model:value="editForm.contact_phone" />
        </Form.Item>
        <Form.Item label="应结算金额">
          <InputNumber
            v-model:value="editForm.settlement_amount"
            style="width: 100%"
            :min="0"
          />
        </Form.Item>
        <Form.Item label="余额">
          <InputNumber v-model:value="editForm.balance" style="width: 100%" :min="0" />
        </Form.Item>
        <Form.Item label="状态">
          <Select v-model:value="editForm.status" :options="statusOptions" />
        </Form.Item>
        <Form.Item label="备注">
          <Input.TextArea v-model:value="editForm.remark" :rows="3" />
        </Form.Item>
      </Form>
    </Modal>

    <Modal
      v-model:open="assignOpen"
      width="900px"
      :confirm-loading="assignSubmitting"
      title="分配自建通道"
      destroy-on-close
      @ok="handleAssignSubmit"
    >
      <Table
        :columns="assignColumns"
        :data-source="aggregateOptions"
        row-key="value"
        :pagination="false"
        :scroll="{ y: 420 }"
        :row-selection="{
          selectedRowKeys: selectedAggregateIds,
          onChange: handleAssignSelectionChange,
        }"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'merchant_rate'">
            <InputNumber
              v-if="selectedAggregateIds.includes(Number(record.value))"
              v-model:value="assignMap[Number(record.value)]!.merchant_rate"
              :min="0"
              :step="0.0001"
            />
          </template>
          <template v-else-if="column.dataIndex === 'status'">
            <Select
              v-if="selectedAggregateIds.includes(Number(record.value))"
              v-model:value="assignMap[Number(record.value)]!.status"
              style="width: 120px"
              :options="statusOptions"
            />
          </template>
        </template>
      </Table>
    </Modal>

    <Modal
      v-model:open="ordersOpen"
      width="1100px"
      :footer="null"
      :title="`${ordersMerchantName} - 商户订单`"
      destroy-on-close
    >
      <Table
        :columns="orderColumns"
        :data-source="orderDataSource"
        :pagination="orderPagination"
        row-key="id"
        :scroll="{ x: 1200 }"
        @change="handleOrdersTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'amount'">
            {{ formatAmount(record.amount) }}
          </template>
          <template v-else-if="column.dataIndex === 'status'">
            <Tag :color="getStatusColor(record.status)">
              {{
                orderStatusOptions.find((item) => item.value === record.status)
                  ?.label ?? record.status
              }}
            </Tag>
          </template>
          <template v-else-if="column.dataIndex === 'notify_status'">
            <Tag :color="getStatusColor(record.notify_status)">
              {{ getStatusText(record.notify_status) }}
            </Tag>
          </template>
          <template v-else-if="column.dataIndex === 'created_at'">
            {{ formatDateTime(record.created_at) }}
          </template>
        </template>
      </Table>
    </Modal>
  </Page>
</template>
