import dayjs from 'dayjs';

import type { Dayjs } from 'dayjs';

import type { AggPayApi } from '#/api/aggpay';

export const statusOptions = [
  { label: '启用', value: 'enabled' },
  { label: '禁用', value: 'disabled' },
];

export const collectionRuleOptions = [
  { label: '固定金额', value: 'fixed' },
  { label: '金额区间', value: 'range' },
];

export const dispatchRuleOptions = [
  { label: '手工权重', value: 'manual_weight' },
  { label: '费率优先', value: 'rate_asc' },
  { label: '稳定优先', value: 'stable_first' },
];

export const orderStatusOptions = [
  { label: '待处理', value: 'pending' },
  { label: '成功', value: 'success' },
  { label: '已支付', value: 'paid' },
  { label: '失败', value: 'failed' },
];

export const notifyStatusOptions = [
  { label: '待通知', value: 'pending' },
  { label: '通知成功', value: 'success' },
  { label: '通知失败', value: 'failed' },
];

export function getStatusText(
  value?: AggPayApi.NotifyStatus | AggPayApi.OrderStatus | AggPayApi.Status,
) {
  const match = [
    ...statusOptions,
    ...orderStatusOptions,
    ...notifyStatusOptions,
  ].find((item) => item.value === value);

  return match?.label ?? value ?? '-';
}

export function getStatusColor(value?: string) {
  switch (value) {
    case 'enabled':
    case 'success':
    case 'paid': {
      return 'green';
    }
    case 'pending': {
      return 'gold';
    }
    case 'failed':
    case 'disabled': {
      return 'red';
    }
    default: {
      return 'default';
    }
  }
}

export function formatDateTime(value?: null | string) {
  if (!value) {
    return '-';
  }

  return dayjs(value).format('YYYY-MM-DD HH:mm:ss');
}

export function formatDate(value?: null | string) {
  if (!value) {
    return '-';
  }

  return dayjs(value).format('YYYY-MM-DD');
}

export function formatDateRange(range?: Dayjs[]) {
  if (!range || range.length !== 2) {
    return {};
  }

  return {
    end_date: range[1]?.format('YYYY-MM-DD'),
    start_date: range[0]?.format('YYYY-MM-DD'),
  };
}

export function formatAmount(value?: number | string) {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed.toFixed(2) : '0.00';
}

export function jsonToText(value?: unknown) {
  if (value === undefined || value === null || value === '') {
    return '';
  }

  return JSON.stringify(value, null, 2);
}

export function textToJson(text?: string, fallback: unknown = []) {
  if (!text?.trim()) {
    return fallback;
  }

  return JSON.parse(text);
}
