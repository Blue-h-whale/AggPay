<script lang="ts" setup>
	import { onMounted, reactive, ref } from 'vue';

	import { Page } from '@vben/common-ui';

	import { Button, Card, Form, Input, InputNumber, Popconfirm, Select, Space, Table, Tag, message } from 'ant-design-vue';
	import type { TableColumnsType } from 'ant-design-vue';

	import {
		createSupplier,
		deleteSupplier,
		getSupplier,
		listSuppliers,
		updateSupplier,
	} from '#/api';
	import type { AggPayApi } from '#/api/aggpay';
	import { formatAmount, getStatusColor, getStatusText, statusOptions } from '#/views/aggpay/shared';
	import { useVbenDrawer } from '@vben/common-ui';

	const loading = ref(false);
	const submitting = ref(false);
	const editingId = ref<number>();
	const dataSource = ref<AggPayApi.Supplier[]>([]);
	const pagination = reactive({
		current: 1,
		pageSize: 10,
		total: 0,
	});

	const searchForm = reactive({
		keyword: '',
		status: undefined as AggPayApi.Status | undefined,
	});

	const editForm = reactive({
		code: '',
		name: '',
		remark: '',
		status: 'enabled' as AggPayApi.Status,
		today_settlement_amount: 0,
		today_success_amount: 0,
		total_balance: 0,
	});

	const [EditDrawer, editDrawerApi] = useVbenDrawer({
		footer: true,
		onCancel() {
			editDrawerApi.close();
		},
		async onConfirm() {
			await handleSubmit();
		},
	});

	const columns : TableColumnsType<AggPayApi.Supplier> = [
		{ dataIndex: 'id', title: 'ID', width: 80 },
		{ dataIndex: 'code', title: '编码', width: 120 },
		{ dataIndex: 'name', title: '名称', width: 160 },
		{ dataIndex: 'status', title: '状态', width: 80 },
		{ dataIndex: 'url', title: 'url', width: 140 },
		{ dataIndex: 'service', title: '服务类', width: 140 },
		{ dataIndex: 'key', title: '密钥', width: 120 },
		{ dataIndex: 'remark', title: '备注' },
		{ dataIndex: 'updated_at', title: '更新时间', width: 180 },
		{ dataIndex: 'action', fixed: 'right', title: '操作', width: 120 },
	];

	function resetEditForm() {
		editingId.value = undefined;
		editForm.code = '';
		editForm.name = '';
		editForm.remark = '';
		editForm.status = 'enabled';
		editForm.url = '';
		editForm.service = '';
		editForm.key = '';
	}

	async function loadData() {
		loading.value = true;
		try {
			const result = await listSuppliers({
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

	function openCreate() {
		resetEditForm();
		editDrawerApi.setState({
			title: '新增供应商',
		});
		editDrawerApi.open();
	}

	async function openEdit(record : Record<string, any>) {
		const detail = await getSupplier(record.id);
		editingId.value = detail.id;
		editForm.code = detail.code;
		editForm.name = detail.name;
		editForm.remark = detail.remark ?? '';
		editForm.status = detail.status;
		editForm.url = detail.url;
		editForm.service = detail.service;
		editForm.key = detail.key;
		editDrawerApi.setState({
			title: '编辑供应商',
		});
		editDrawerApi.open();
	}

	async function handleSubmit() {
		submitting.value = true;
		editDrawerApi.setState({ submitting: true });
		try {
			const payload = {
				...editForm
			};
			if (editingId.value) {
				await updateSupplier(editingId.value, payload);
				message.success('供应商更新成功');
			} else {
				await createSupplier(payload);
				message.success('供应商创建成功');
			}
			editDrawerApi.close();
			await loadData();
		} finally {
			submitting.value = false;
			editDrawerApi.setState({ submitting: false });
		}
	}

	async function handleDelete(record : Record<string, any>) {
		await deleteSupplier(record.id);
		message.success(`已删除供应商 ${record.name}`);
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

	onMounted(() => {
		loadData();
	});
</script>
<template>
	<Page auto-content-height>
		<Space direction="vertical" style="display: flex" :size="16">
			<Card :bordered="false" title="供应商管理">
				<Form layout="inline">
					<Form.Item label="关键字">
						<Input v-model:value="searchForm.keyword" allow-clear placeholder="编码/名称" @press-enter="handleSearch" />
					</Form.Item>
					<Form.Item label="状态">
						<Select v-model:value="searchForm.status" allow-clear style="width: 140px" :options="statusOptions" />
					</Form.Item>
					<Form.Item>
						<Space>
							<Button type="primary" @click="handleSearch">查询</Button>
							<Button @click="openCreate">新增供应商</Button>
						</Space>
					</Form.Item>
				</Form>
			</Card>
			<Card :bordered="false">
				<Table :columns="columns" :data-source="dataSource" :loading="loading" :pagination="pagination" row-key="id" :scroll="{ x: 1320 }" @change="handleTableChange">
					<template #bodyCell="{ column, record }">
						<template v-if="column.dataIndex === 'status'">
							<Tag :color="getStatusColor(record.status)">{{ getStatusText(record.status) }}</Tag>
						</template>
						<template v-else-if="column.dataIndex === 'action'">
							<Space>
								<Button type="link" size="small" @click="openEdit(record)">编辑</Button>
								<Popconfirm title="确认删除该供应商？" @confirm="handleDelete(record)">
									<Button danger type="link" size="small">删除</Button>
								</Popconfirm>
							</Space>
						</template>
					</template>
				</Table>
			</Card>
		</Space>
		<EditDrawer>
			<Form layout="vertical">
				<Form.Item label="编码" required>
					<Input v-model:value="editForm.code" />
				</Form.Item>
				<Form.Item label="名称" required>
					<Input v-model:value="editForm.name" />
				</Form.Item>
				<Form.Item label="状态" required>
					<Select v-model:value="editForm.status" :options="statusOptions" />
				</Form.Item>
				<Form.Item label="url" required>
					<Input v-model:value="editForm.url" />
				</Form.Item>
				<Form.Item label="服务类" required>
					<Input v-model:value="editForm.service" />
				</Form.Item>
				<Form.Item label="密钥" required>
					<Input v-model:value="editForm.key" />
				</Form.Item>
				<Form.Item label="备注">
					<Input.TextArea v-model:value="editForm.remark" :rows="3" />
				</Form.Item>
			</Form>
		</EditDrawer>
	</Page>
</template>