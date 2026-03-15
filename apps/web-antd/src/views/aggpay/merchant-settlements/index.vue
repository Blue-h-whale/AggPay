<script lang="ts" setup>
import { onMounted, reactive, ref } from 'vue';

import { Page } from '@vben/common-ui';

import { Button, Card, DatePicker, Form, Input, InputNumber, Modal, Select, Space, Table } from 'ant-design-vue';
import type { TableColumnsType } from 'ant-design-vue';

import {
  createMerchantSettlement,
  getMerchantOptions,
  listMerchantSettlements,
} from '#/api';
import type { AggPayApi } from '#/api/aggpay';
import { formatAmount, formatDateRange, formatDateTime } from '#/views/aggpay/shared';

const loading = ref(false);
const submitting = ref(false);
const modalOpen = ref(false);
const dataSource = ref<AggPayApi.MerchantSettlement[]>([]);
const merchantOptions = ref<AggPayApi.OptionItem[]>([]);
const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
});

const searchForm = reactive({
  merchant_id: undefined as number | undefined,
  range: undefined as any,
});

const editForm = reactive({
  merchant_id: undefined as number | undefined,
  occurred_at: undefined as any,
  payable_amount: 0,
  remark: '',
  settlement_amount: 0,
});

const columns: TableColumnsType<AggPayApi.MerchantSettlement> = [
  { dataIndex: 'serial_no', title: '流水号', width: 180 },
  { dataIndex: 'merchant', title: '商户', width: 180 },
  { dataIndex: 'payable_amount', title: '应付金额', width: 120 },
  { dataIndex: 'settlement_amount', title: '结算金额', width: 120 },
  { dataIndex: 'occurred_at', title: '发生时间', width: 180 },
  { dataIndex: 'remark', title: '备注' },
  { dataIndex: 'created_at', title: '创建时间', width: 180 },
];

function resetEditForm() {
  editForm.merchant_id = undefined;
  editForm.occurred_at = undefined;
  editForm.payable_amount = 0;
  editForm.remark = '';
  editForm.settlement_amount = 0;
}

async function loadBaseOptions() {
  merchantOptions.value = await getMerchantOptions();
}

async function loadData() {
  loading.value = true;
  try {
    const result = await listMerchantSettlements({
      merchant_id: searchForm.merchant_id,
      page: pagination.current,
      per_page: pagination.pageSize,
      ...formatDateRange(searchForm.range),
    });
    dataSource.value = result.items;
    pagination.total = result.total;
  } finally {
    loading.value = false;
  }
}

function openCreate() {
  resetEditForm();
  modalOpen.value = true;
}

async function handleSubmit() {
  submitting.value = true;
  try {
    await createMerchantSettlement({
      merchant_id: editForm.merchant_id,
      occurred_at: editForm.occurred_at?.format('YYYY-MM-DD HH:mm:ss'),
      payable_amount: Number(editForm.payable_amount),
      remark: editForm.remark,
      settlement_amount: Number(editForm.settlement_amount),
    });
    modalOpen.value = false;
    await loadData();
  } finally {
    submitting.value = false;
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
      <Card :bordered="false" title="商户结算管理">
        <Form layout="inline">
          <Form.Item label="商户">
            <Select
              v-model:value="searchForm.merchant_id"
              allow-clear
              style="width: 220px"
              :options="merchantOptions"
            />
          </Form.Item>
          <Form.Item label="时间范围">
            <DatePicker.RangePicker v-model:value="searchForm.range" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" @click="handleSearch">查询</Button>
              <Button @click="openCreate">登记结算</Button>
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
          @change="handleTableChange"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.dataIndex === 'merchant'">
              {{ record.merchant?.name ?? '-' }}
            </template>
            <template
              v-else-if="
                column.dataIndex === 'payable_amount' ||
                column.dataIndex === 'settlement_amount'
              "
            >
              {{ formatAmount(record[column.dataIndex]) }}
            </template>
            <template
              v-else-if="column.dataIndex === 'occurred_at' || column.dataIndex === 'created_at'"
            >
              {{ formatDateTime(record[column.dataIndex]) }}
            </template>
          </template>
        </Table>
      </Card>
    </Space>

    <Modal
      v-model:open="modalOpen"
      :confirm-loading="submitting"
      title="登记商户结算"
      destroy-on-close
      @ok="handleSubmit"
    >
      <Form layout="vertical">
        <Form.Item label="商户" required>
          <Select v-model:value="editForm.merchant_id" :options="merchantOptions" />
        </Form.Item>
        <Form.Item label="应付金额">
          <InputNumber v-model:value="editForm.payable_amount" style="width: 100%" :min="0" />
        </Form.Item>
        <Form.Item label="结算金额" required>
          <InputNumber
            v-model:value="editForm.settlement_amount"
            style="width: 100%"
            :min="0.01"
          />
        </Form.Item>
        <Form.Item label="发生时间" required>
          <DatePicker
            v-model:value="editForm.occurred_at"
            show-time
            style="width: 100%"
          />
        </Form.Item>
        <Form.Item label="备注">
          <Input.TextArea v-model:value="editForm.remark" :rows="3" />
        </Form.Item>
      </Form>
    </Modal>
  </Page>
</template>
