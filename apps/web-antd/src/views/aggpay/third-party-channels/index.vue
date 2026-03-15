<script lang="ts" setup>
	import { onMounted, reactive, ref } from 'vue';

	import { Page } from '@vben/common-ui';

	import { Button, Card, Form, Input, InputNumber, Modal, Popconfirm, Select, Space, Tag, message } from 'ant-design-vue';
	import type { TableColumnsType } from 'ant-design-vue';

	import {
		createThirdPartyChannel,
		deleteThirdPartyChannel,
		getChannelTypeOptionsAll,
		getChannelTypeOptions,
		getSupplierOptionsAll,
		getSupplierOptions,
		getThirdPartyChannel,
		listThirdPartyChannels,
		updateThirdPartyChannel,
	} from '#/api';
	import type { AggPayApi } from '#/api/aggpay';
	import {
		collectionRuleOptions,
		formatAmount,
		getStatusColor,
		getStatusText,
		jsonToText,
		statusOptions,
		textToJson,
	} from '#/views/aggpay/shared';
	import { Table } from 'ant-design-vue';

	const loading = ref(false);
	const submitting = ref(false);
	const modalOpen = ref(false);
	const editingId = ref<number>();
	const dataSource = ref<AggPayApi.ThirdPartyChannel[]>([]);
	const supplierOptions = ref<AggPayApi.OptionItem[]>([]);
	const supplierOptionsAll = ref<AggPayApi.OptionItem[]>([]);
	const channelTypeOptions = ref<AggPayApi.OptionItem[]>([]);
	const channelTypeOptionsAll = ref<AggPayApi.OptionItem[]>([]);
	const pagination = reactive({
		current: 1,
		pageSize: 10,
		total: 0,
	});

	const searchForm = reactive({
		channel_type_id: undefined as number | undefined,
		keyword: '',
		status: undefined as AggPayApi.Status | undefined,
		supplier_id: undefined as number | undefined,
	});

	const editForm = reactive({
		callback_config_text: '',
		channel_type_id: undefined as number | undefined,
		code: '',
		collection_rule_type: 'fixed' as AggPayApi.CollectionRuleType,
		config_text: '',
		credit_limit: 0,
		fixed_amount: 0,
		max_amount: 0,
		min_amount: 0,
		name: '',
		prepaid_balance: 0,
		rate: 0,
		remark: '',
		status: 'enabled' as AggPayApi.Status,
		success_rate_day: 0,
		success_rate_hour: 0,
		supplier_id: undefined as number | undefined,
	});

	const columns : TableColumnsType<AggPayApi.ThirdPartyChannel> = [
		{ dataIndex: 'id', title: 'ID', width: 80 },
		{ dataIndex: 'supplier', title: '供应商', width: 180 },
		{ dataIndex: 'channelType', title: '通道类型', width: 180 },
		{ dataIndex: 'code', title: '编码', width: 140 },
		{ dataIndex: 'name', title: '名称', width: 180 },
		{ dataIndex: 'collection_rule_type', title: '归集规则', width: 120 },
		{ dataIndex: 'rate', title: '费率', width: 100 },
		{ dataIndex: 'status', title: '状态', width: 80 },
		{ dataIndex: 'prepaid_balance', title: '预付余额', width: 120 },
		{ dataIndex: 'credit_limit', title: '信用额度', width: 120 },
		{ dataIndex: 'updated_at', title: '更新时间', width: 180 },
		{ dataIndex: 'action', fixed: 'right', title: '操作', width: 120 },
	];

	function resetEditForm() {
		editingId.value = undefined;
		editForm.callback_config_text = '';
		editForm.channel_type_id = undefined;
		editForm.code = '';
		editForm.collection_rule_type = 'fixed';
		editForm.config_text = '';
		editForm.credit_limit = 0;
		editForm.fixed_amount = 0;
		editForm.max_amount = 0;
		editForm.min_amount = 0;
		editForm.name = '';
		editForm.prepaid_balance = 0;
		editForm.rate = 0;
		editForm.remark = '';
		editForm.status = 'enabled';
		editForm.success_rate_day = 0;
		editForm.success_rate_hour = 0;
		editForm.supplier_id = undefined;
	}

	async function loadBaseOptions() {
		const [suppliers, suppliersAll, channelTypes, channelTypesAll] = await Promise.all([
			getSupplierOptions(),
			getSupplierOptionsAll(),
			getChannelTypeOptions(),
			getChannelTypeOptionsAll(),
		]);
		supplierOptions.value = suppliers;
		supplierOptionsAll.value = suppliersAll;
		channelTypeOptions.value = channelTypes;
		channelTypeOptionsAll.value = channelTypesAll;
	}

	async function loadData() {
		loading.value = true;
		try {
			const result = await listThirdPartyChannels({
				channel_type_id: searchForm.channel_type_id,
				keyword: searchForm.keyword || undefined,
				page: pagination.current,
				per_page: pagination.pageSize,
				status: searchForm.status,
				supplier_id: searchForm.supplier_id,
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

	async function openEdit(record : Record<string, any>) {
		const detail = await getThirdPartyChannel(record.id);
		editingId.value = detail.id;
		editForm.callback_config_text = jsonToText(detail.callback_config_json);
		editForm.channel_type_id = detail.channel_type_id;
		editForm.code = detail.code;
		editForm.collection_rule_type = detail.collection_rule_type;
		editForm.config_text = jsonToText(detail.config_json);
		editForm.credit_limit = Number(detail.credit_limit ?? 0);
		editForm.fixed_amount = Number(detail.fixed_amount ?? 0);
		editForm.max_amount = Number(detail.max_amount ?? 0);
		editForm.min_amount = Number(detail.min_amount ?? 0);
		editForm.name = detail.name;
		editForm.prepaid_balance = Number(detail.prepaid_balance ?? 0);
		editForm.rate = Number(detail.rate ?? 0);
		editForm.remark = detail.remark ?? '';
		editForm.status = detail.status;
		editForm.success_rate_day = Number(detail.success_rate_day ?? 0);
		editForm.success_rate_hour = Number(detail.success_rate_hour ?? 0);
		editForm.supplier_id = detail.supplier_id;
		modalOpen.value = true;
	}

	async function handleSubmit() {
		submitting.value = true;
		try {
			const payload = {
				callback_config_json: textToJson(editForm.callback_config_text),
				channel_type_id: editForm.channel_type_id,
				code: editForm.code,
				collection_rule_type: editForm.collection_rule_type,
				config_json: textToJson(editForm.config_text),
				credit_limit: Number(editForm.credit_limit),
				fixed_amount: Number(editForm.fixed_amount),
				max_amount: Number(editForm.max_amount),
				min_amount: Number(editForm.min_amount),
				name: editForm.name,
				prepaid_balance: Number(editForm.prepaid_balance),
				rate: Number(editForm.rate),
				remark: editForm.remark,
				status: editForm.status,
				success_rate_day: Number(editForm.success_rate_day),
				success_rate_hour: Number(editForm.success_rate_hour),
				supplier_id: editForm.supplier_id,
			};
			if (editingId.value) {
				await updateThirdPartyChannel(editingId.value, payload);
				message.success('三方通道更新成功');
			} else {
				await createThirdPartyChannel(payload);
				message.success('三方通道创建成功');
			}
			modalOpen.value = false;
			await loadData();
		} finally {
			submitting.value = false;
		}
	}

	async function handleDelete(record : Record<string, any>) {
		await deleteThirdPartyChannel(record.id);
		message.success(`已删除三方通道 ${record.name}`);
		await loadData();
	}

	function handleTableChange(page : { current ?: number; pageSize ?: number }) {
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
			<Card :bordered="false" title="三方通道管理">
				<Form layout="inline">
					<Form.Item label="关键字">
						<Input v-model:value="searchForm.keyword" allow-clear placeholder="编码/名称" @press-enter="handleSearch" />
					</Form.Item>
					<Form.Item label="供应商">
						<Select v-model:value="searchForm.supplier_id" allow-clear style="width: 180px" :options="supplierOptionsAll" />
					</Form.Item>
					<Form.Item label="通道类型">
						<Select v-model:value="searchForm.channel_type_id" allow-clear style="width: 180px" :options="channelTypeOptionsAll" />
					</Form.Item>
					<Form.Item label="状态">
						<Select v-model:value="searchForm.status" allow-clear style="width: 140px" :options="statusOptions" />
					</Form.Item>
					<Form.Item>
						<Space>
							<Button type="primary" @click="handleSearch">查询</Button>
							<Button @click="openCreate">新增三方通道</Button>
						</Space>
					</Form.Item>
				</Form>
			</Card>
			<Card :bordered="false">
				<Table :columns="columns" :data-source="dataSource" :loading="loading" :pagination="pagination" row-key="id" :scroll="{ x: 1800 }" @change="handleTableChange">
					<template #bodyCell="{ column, record }">
						<template v-if="column.dataIndex === 'supplier'">
							{{ record.supplier?.name ?? '-' }}
						</template>
						<template v-else-if="column.dataIndex === 'channelType'">
							{{ record.channelType?.name ?? '-' }}
						</template>
						<template v-else-if="column.dataIndex === 'collection_rule_type'">
							{{ record.collection_rule_type === 'fixed' ? '固定金额' : '金额区间' }}
						</template>
						<template v-else-if="column.dataIndex === 'rate' || column.dataIndex === 'prepaid_balance' || column.dataIndex === 'credit_limit'">
							{{ formatAmount(record[column.dataIndex]) }}
						</template>
						<template v-else-if="column.dataIndex === 'status'">
							<Tag :color="getStatusColor(record.status)">{{ getStatusText(record.status) }}</Tag>
						</template>
						<template v-else-if="column.dataIndex === 'action'">
							<Space>
								<Button type="link" size="small" @click="openEdit(record)">编辑</Button>
								<Popconfirm title="确认删除该三方通道？" @confirm="handleDelete(record)">
									<Button danger type="link" size="small">删除</Button>
								</Popconfirm>
							</Space>
						</template>
					</template>
				</Table>
			</Card>
		</Space>
		<Modal v-model:open="modalOpen" width="760px" :confirm-loading="submitting" :title="editingId ? '编辑三方通道' : '新增三方通道'" destroy-on-close @ok="handleSubmit">
			<Form layout="vertical">
				<Form.Item label="供应商" required>
					<Select v-model:value="editForm.supplier_id" :options="supplierOptions" />
				</Form.Item>
				<Form.Item label="通道类型" required>
					<Select v-model:value="editForm.channel_type_id" :options="channelTypeOptions" />
				</Form.Item>
				<Form.Item label="编码" required>
					<Input v-model:value="editForm.code" />
				</Form.Item>
				<Form.Item label="名称" required>
					<Input v-model:value="editForm.name" />
				</Form.Item>
				<Form.Item label="归集规则">
					<Select v-model:value="editForm.collection_rule_type" :options="collectionRuleOptions" />
				</Form.Item>
				<Form.Item label="费率">
					<InputNumber v-model:value="editForm.rate" style="width: 100%" :min="0" :step="0.0001" />
				</Form.Item>
				<Form.Item label="固定金额">
					<InputNumber v-model:value="editForm.fixed_amount" style="width: 100%" :min="0" />
				</Form.Item>
				<Form.Item label="最小金额">
					<InputNumber v-model:value="editForm.min_amount" style="width: 100%" :min="0" />
				</Form.Item>
				<Form.Item label="最大金额">
					<InputNumber v-model:value="editForm.max_amount" style="width: 100%" :min="0" />
				</Form.Item>
				<Form.Item label="预付余额">
					<InputNumber v-model:value="editForm.prepaid_balance" style="width: 100%" :min="0" />
				</Form.Item>
				<Form.Item label="信用额度">
					<InputNumber v-model:value="editForm.credit_limit" style="width: 100%" :min="0" />
				</Form.Item>
				<Form.Item label="小时成功率">
					<InputNumber v-model:value="editForm.success_rate_hour" style="width: 100%" :min="0" />
				</Form.Item>
				<Form.Item label="日成功率">
					<InputNumber v-model:value="editForm.success_rate_day" style="width: 100%" :min="0" />
				</Form.Item>
				<Form.Item label="状态">
					<Select v-model:value="editForm.status" :options="statusOptions" />
				</Form.Item>
				<Form.Item label="渠道配置 JSON">
					<Input.TextArea v-model:value="editForm.config_text" :rows="4" placeholder='例如: [{"key":"value"}]' />
				</Form.Item>
				<Form.Item label="回调配置 JSON">
					<Input.TextArea v-model:value="editForm.callback_config_text" :rows="4" />
				</Form.Item>
				<Form.Item label="备注">
					<Input.TextArea v-model:value="editForm.remark" :rows="3" />
				</Form.Item>
			</Form>
		</Modal>
	</Page>
</template>