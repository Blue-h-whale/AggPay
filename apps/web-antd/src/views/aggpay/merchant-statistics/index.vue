<script lang="ts" setup>
import { onMounted, reactive, ref } from 'vue';

import { Page } from '@vben/common-ui';

import { Button, Card, DatePicker, Form, Select, Space, Table } from 'ant-design-vue';
import type { TableColumnsType } from 'ant-design-vue';

import { getMerchantOptions, listMerchantStatistics } from '#/api';
import type { AggPayApi } from '#/api/aggpay';
import { formatAmount, formatDate, formatDateRange } from '#/views/aggpay/shared';

const loading = ref(false);
const dataSource = ref<AggPayApi.MerchantStatistic[]>([]);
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

const columns: TableColumnsType<AggPayApi.MerchantStatistic> = [
  { dataIndex: 'statistic_date', title: '统计日期', width: 140 },
  { dataIndex: 'merchant', title: '商户', width: 180 },
  { dataIndex: 'success_order_count', title: '成功订单数', width: 120 },
  { dataIndex: 'success_amount', title: '成功金额', width: 120 },
  { dataIndex: 'merchant_fee', title: '商户手续费', width: 120 },
  { dataIndex: 'payable_amount', title: '应付金额', width: 120 },
  { dataIndex: 'settlement_amount', title: '结算金额', width: 120 },
  { dataIndex: 'balance_snapshot', title: '余额快照', width: 120 },
];

async function loadBaseOptions() {
  merchantOptions.value = await getMerchantOptions();
}

async function loadData() {
  loading.value = true;
  try {
    const result = await listMerchantStatistics({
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
      <Card :bordered="false" title="商户日统计">
        <Form layout="inline">
          <Form.Item label="商户">
            <Select
              v-model:value="searchForm.merchant_id"
              allow-clear
              style="width: 220px"
              :options="merchantOptions"
            />
          </Form.Item>
          <Form.Item label="日期范围">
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
          @change="handleTableChange"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.dataIndex === 'merchant'">
              {{ record.merchant?.name ?? '-' }}
            </template>
            <template v-else-if="column.dataIndex === 'statistic_date'">
              {{ formatDate(record.statistic_date) }}
            </template>
            <template
              v-else-if="
                column.dataIndex === 'success_amount' ||
                column.dataIndex === 'merchant_fee' ||
                column.dataIndex === 'payable_amount' ||
                column.dataIndex === 'settlement_amount' ||
                column.dataIndex === 'balance_snapshot'
              "
            >
              {{ formatAmount(record[column.dataIndex]) }}
            </template>
          </template>
        </Table>
      </Card>
    </Space>
  </Page>
</template>
