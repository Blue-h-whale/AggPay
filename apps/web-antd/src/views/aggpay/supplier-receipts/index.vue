<script lang="ts" setup>
import { onMounted, reactive, ref } from 'vue';

import { Page } from '@vben/common-ui';

import { Button, Card, DatePicker, Form, Input, InputNumber, Modal, Select, Space, Table } from 'ant-design-vue';
import type { TableColumnsType } from 'ant-design-vue';

import {
  createSupplierReceipt,
  getSupplierOptions,
  listSupplierReceipts,
} from '#/api';
import type { AggPayApi } from '#/api/aggpay';
import { formatAmount, formatDateRange, formatDateTime } from '#/views/aggpay/shared';

const loading = ref(false);
const submitting = ref(false);
const modalOpen = ref(false);
const dataSource = ref<AggPayApi.SupplierReceipt[]>([]);
const supplierOptions = ref<AggPayApi.OptionItem[]>([]);
const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
});

const searchForm = reactive({
  range: undefined as any,
  supplier_id: undefined as number | undefined,
});

const editForm = reactive({
  occurred_at: undefined as any,
  remark: '',
  settlement_amount: 0,
  supplier_id: undefined as number | undefined,
});

const columns: TableColumnsType<AggPayApi.SupplierReceipt> = [
  { dataIndex: 'serial_no', title: '流水号', width: 180 },
  { dataIndex: 'supplier', title: '供应商', width: 180 },
  { dataIndex: 'settlement_amount', title: '结算金额', width: 120 },
  { dataIndex: 'occurred_at', title: '发生时间', width: 180 },
  { dataIndex: 'remark', title: '备注' },
  { dataIndex: 'created_at', title: '创建时间', width: 180 },
];

function resetEditForm() {
  editForm.occurred_at = undefined;
  editForm.remark = '';
  editForm.settlement_amount = 0;
  editForm.supplier_id = undefined;
}

async function loadBaseOptions() {
  supplierOptions.value = await getSupplierOptions();
}

async function loadData() {
  loading.value = true;
  try {
    const result = await listSupplierReceipts({
      page: pagination.current,
      per_page: pagination.pageSize,
      supplier_id: searchForm.supplier_id,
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
    await createSupplierReceipt({
      occurred_at: editForm.occurred_at?.format('YYYY-MM-DD HH:mm:ss'),
      remark: editForm.remark,
      settlement_amount: Number(editForm.settlement_amount),
      supplier_id: editForm.supplier_id,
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
      <Card :bordered="false" title="供应商收款管理">
        <Form layout="inline">
          <Form.Item label="供应商">
            <Select
              v-model:value="searchForm.supplier_id"
              allow-clear
              style="width: 220px"
              :options="supplierOptions"
            />
          </Form.Item>
          <Form.Item label="时间范围">
            <DatePicker.RangePicker v-model:value="searchForm.range" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" @click="handleSearch">查询</Button>
              <Button @click="openCreate">登记收款</Button>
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
            <template v-if="column.dataIndex === 'supplier'">
              {{ record.supplier?.name ?? '-' }}
            </template>
            <template v-else-if="column.dataIndex === 'settlement_amount'">
              {{ formatAmount(record.settlement_amount) }}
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
      title="登记供应商收款"
      destroy-on-close
      @ok="handleSubmit"
    >
      <Form layout="vertical">
        <Form.Item label="供应商" required>
          <Select v-model:value="editForm.supplier_id" :options="supplierOptions" />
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
