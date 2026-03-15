<script lang="ts" setup>
	import { onMounted, reactive, ref } from 'vue';

	import { Page } from '@vben/common-ui';

	import { Button, Card, Form, Input, InputNumber, Modal, Popconfirm, Select, Space, Table, Tag, message } from 'ant-design-vue';
	import type { TableColumnsType } from 'ant-design-vue';

	import {
		createChannelType,
		deleteChannelType,
		getChannelType,
		listChannelTypes,
		updateChannelType,
	} from '#/api';
	import type { AggPayApi } from '#/api/aggpay';
	import { getStatusColor, getStatusText, statusOptions } from '#/views/aggpay/shared';

	const loading = ref(false);
	const submitting = ref(false);
	const modalOpen = ref(false);
	const editingId = ref<number>();
	const dataSource = ref<AggPayApi.ChannelType[]>([]);
	const pagination = reactive({
		current: 1,
		pageSize: 10,
		total: 0,
	});

	const searchForm = reactive({
		keyword: '',
	});

	const editForm = reactive({
		code: '',
		name: '',
		sort: 1,
		status: 'enabled' as AggPayApi.Status,
	});

	const columns : TableColumnsType<AggPayApi.ChannelType> = [
		{ dataIndex: 'id', title: 'ID', width: 80 },
		{ dataIndex: 'code', title: '编码', width: 140 },
		{ dataIndex: 'name', title: '名称', width: 180 },
		{ dataIndex: 'sort', title: '排序', width: 100 },
		{ dataIndex: 'status', title: '状态', width: 100 },
		{ dataIndex: 'updated_at', title: '更新时间', width: 180 },
		{ dataIndex: 'action', fixed: 'right', title: '操作', width: 180 },
	];

	function resetEditForm() {
		editingId.value = undefined;
		editForm.code = '';
		editForm.name = '';
		editForm.sort = 1;
		editForm.status = 'enabled';
	}

	async function loadData() {
		loading.value = true;
		try {
			const result = await listChannelTypes({
				keyword: searchForm.keyword || undefined,
				page: pagination.current,
				per_page: pagination.pageSize,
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
		const detail = await getChannelType(record.id);
		editingId.value = detail.id;
		editForm.code = detail.code;
		editForm.name = detail.name;
		editForm.sort = detail.sort ?? 1;
		editForm.status = detail.status;
		modalOpen.value = true;
	}

	async function handleSubmit() {
		submitting.value = true;
		try {
			const payload = {
				...editForm,
				sort: Number(editForm.sort),
			};
			if (editingId.value) {
				await updateChannelType(editingId.value, payload);
				message.success('通道类型更新成功');
			} else {
				await createChannelType(payload);
				message.success('通道类型创建成功');
			}
			modalOpen.value = false;
			await loadData();
		} finally {
			submitting.value = false;
		}
	}

	async function handleDelete(record : Record<string, any>) {
		await deleteChannelType(record.id);
		message.success(`已删除通道类型 ${record.name}`);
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
			<Card :bordered="false" title="通道类型管理">
				<Form layout="inline">
					<Form.Item label="关键字">
						<Input v-model:value="searchForm.keyword" allow-clear placeholder="编码/名称" @press-enter="handleSearch" />
					</Form.Item>
					<Form.Item>
						<Space>
							<Button type="primary" @click="handleSearch">查询</Button>
							<Button @click="openCreate">新增类型</Button>
						</Space>
					</Form.Item>
				</Form>
			</Card>
			<Card :bordered="false">
				<Table :columns="columns" :data-source="dataSource" :loading="loading" :pagination="pagination" row-key="id" @change="handleTableChange">
					<template #bodyCell="{ column, record }">
						<template v-if="column.dataIndex === 'status'">
							<Tag :color="getStatusColor(record.status)">{{ getStatusText(record.status) }}</Tag>
						</template>
						<template v-else-if="column.dataIndex === 'action'">
							<Space>
								<Button type="link" size="small" @click="openEdit(record)">编辑</Button>
								<Popconfirm title="确认删除该通道类型？" @confirm="handleDelete(record)">
									<Button danger type="link" size="small">删除</Button>
								</Popconfirm>
							</Space>
						</template>
					</template>
				</Table>
			</Card>
		</Space>
		<Modal v-model:open="modalOpen" :confirm-loading="submitting" :title="editingId ? '编辑通道类型' : '新增通道类型'" destroy-on-close @ok="handleSubmit">
			<Form layout="vertical">
				<Form.Item label="编码" required>
					<Input v-model:value="editForm.code" />
				</Form.Item>
				<Form.Item label="名称" required>
					<Input v-model:value="editForm.name" />
				</Form.Item>
				<Form.Item label="排序">
					<InputNumber v-model:value="editForm.sort" style="width: 100%" :min="0" />
				</Form.Item>
				<Form.Item label="状态" required>
					<Select v-model:value="editForm.status" :options="statusOptions" />
				</Form.Item>
			</Form>
		</Modal>
	</Page>
</template>