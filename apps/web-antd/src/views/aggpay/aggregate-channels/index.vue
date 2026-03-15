<script lang="ts" setup>
	import { onMounted, reactive, ref } from 'vue';

	import { Page } from '@vben/common-ui';

	import { Button, Card, Form, Input, InputNumber, Modal, Popconfirm, Select, Space, Table, Tag, message } from 'ant-design-vue';
	import type { TableColumnsType } from 'ant-design-vue';

	import {
		assignAggregateThirdPartyChannels,
		createAggregateChannel,
		deleteAggregateChannel,
		getAggregateChannel,
		listAggregateChannels,
		listThirdPartyChannels,
		updateAggregateChannel,
	} from '#/api';
	import type { AggPayApi } from '#/api/aggpay';
	import { dispatchRuleOptions, formatAmount, getStatusColor, getStatusText, jsonToText, statusOptions, textToJson } from '#/views/aggpay/shared';

	const loading = ref(false);
	const submitting = ref(false);
	const assignSubmitting = ref(false);
	const modalOpen = ref(false);
	const assignOpen = ref(false);
	const editingId = ref<number>();
	const assigningId = ref<number>();
	const dataSource = ref<AggPayApi.AggregateChannel[]>([]);
	const thirdPartyOptions = ref<AggPayApi.ThirdPartyChannel[]>([]);
	const selectedThirdPartyIds = ref<number[]>([]);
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
		dispatch_rule_type: 'manual_weight' as AggPayApi.DispatchRuleType,
		dispatch_rule_value_text: '',
		name: '',
		rate: 0,
		remark: '',
		status: 'enabled' as AggPayApi.Status,
	});

	const assignMap = reactive<
		Record<number, { priority : number; status : AggPayApi.Status; weight : number }>
	>({});

	const columns : TableColumnsType<AggPayApi.AggregateChannel> = [
		{ dataIndex: 'id', title: 'ID', width: 80 },
		{ dataIndex: 'code', title: '编码', width: 140 },
		{ dataIndex: 'name', title: '名称', width: 180 },
		{ dataIndex: 'rate', title: '平台费率', width: 120 },
		{ dataIndex: 'dispatch_rule_type', title: '分发规则', width: 140 },
		{ dataIndex: 'status', title: '状态', width: 100 },
		{ dataIndex: 'third_party_channels', title: '已绑三方通道', width: 140 },
		{ dataIndex: 'updated_at', title: '更新时间', width: 180 },
		{ dataIndex: 'action', fixed: 'right', title: '操作', width: 240 },
	];

	const assignColumns : TableColumnsType<AggPayApi.ThirdPartyChannel> = [
		{ dataIndex: 'name', title: '三方通道', width: 180 },
		{ dataIndex: 'supplier', title: '供应商', width: 160 },
		{ dataIndex: 'channelType', title: '通道类型', width: 160 },
		{ dataIndex: 'weight', title: '权重', width: 120 },
		{ dataIndex: 'priority', title: '优先级', width: 120 },
		{ dataIndex: 'status', title: '状态', width: 120 },
	];

	function resetEditForm() {
		editingId.value = undefined;
		editForm.code = '';
		editForm.dispatch_rule_type = 'manual_weight';
		editForm.dispatch_rule_value_text = '';
		editForm.name = '';
		editForm.rate = 0;
		editForm.remark = '';
		editForm.status = 'enabled';
	}

	function resetAssignState() {
		assigningId.value = undefined;
		selectedThirdPartyIds.value = [];
		Object.keys(assignMap).forEach((key) => {
			delete assignMap[Number(key)];
		});
	}

	async function loadThirdPartyOptions() {
		const result = await listThirdPartyChannels({ page: 1, per_page: 100 });
		thirdPartyOptions.value = result.items;
	}

	async function loadData() {
		loading.value = true;
		try {
			const result = await listAggregateChannels({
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
		modalOpen.value = true;
	}

	async function openEdit(record : Record<string, any>) {
		const detail = await getAggregateChannel(record.id);
		editingId.value = detail.id;
		editForm.code = detail.code;
		editForm.dispatch_rule_type = detail.dispatch_rule_type;
		editForm.dispatch_rule_value_text = jsonToText(detail.dispatch_rule_value);
		editForm.name = detail.name;
		editForm.rate = Number(detail.rate ?? 0);
		editForm.remark = detail.remark ?? '';
		editForm.status = detail.status;
		modalOpen.value = true;
	}

	async function openAssign(record : Record<string, any>) {
		resetAssignState();
		assigningId.value = record.id;
		if (thirdPartyOptions.value.length === 0) {
			await loadThirdPartyOptions();
		}
		const detail = await getAggregateChannel(record.id);
		(detail.third_party_channels ?? []).forEach((item) => {
			selectedThirdPartyIds.value.push(item.id);
			assignMap[item.id] = {
				priority: Number(item.pivot?.priority ?? 1),
				status: item.pivot?.status ?? 'enabled',
				weight: Number(item.pivot?.weight ?? 100),
			};
		});
		assignOpen.value = true;
	}

	async function handleSubmit() {
		submitting.value = true;
		try {
			const payload = {
				code: editForm.code,
				dispatch_rule_type: editForm.dispatch_rule_type,
				dispatch_rule_value: textToJson(editForm.dispatch_rule_value_text),
				name: editForm.name,
				rate: Number(editForm.rate),
				remark: editForm.remark,
				status: editForm.status,
			};
			if (editingId.value) {
				await updateAggregateChannel(editingId.value, payload);
				message.success('自建通道更新成功');
			} else {
				await createAggregateChannel(payload);
				message.success('自建通道创建成功');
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
			await assignAggregateThirdPartyChannels(
				assigningId.value,
				selectedThirdPartyIds.value.map((id) => ({
					priority: assignMap[id]?.priority ?? 1,
					status: assignMap[id]?.status ?? 'enabled',
					third_party_channel_id: id,
					weight: assignMap[id]?.weight ?? 100,
				})),
			);
			message.success('三方通道分配成功');
			assignOpen.value = false;
			await loadData();
		} finally {
			assignSubmitting.value = false;
		}
	}

	async function handleDelete(record : Record<string, any>) {
		await deleteAggregateChannel(record.id);
		message.success(`已删除自建通道 ${record.name}`);
		await loadData();
	}

	function handleAssignSelectionChange(keys : Array<number | string>) {
		selectedThirdPartyIds.value = keys.map((item) => Number(item));
		selectedThirdPartyIds.value.forEach((id) => {
			if (!assignMap[id]) {
				assignMap[id] = {
					priority: 1,
					status: 'enabled',
					weight: 100,
				};
			}
		});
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
		await loadData();
	});
</script>
<template>
	<Page auto-content-height>
		<Space direction="vertical" style="display: flex" :size="16">
			<Card :bordered="false" title="自建通道管理">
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
							<Button @click="openCreate">新增自建通道</Button>
						</Space>
					</Form.Item>
				</Form>
			</Card>
			<Card :bordered="false">
				<Table :columns="columns" :data-source="dataSource" :loading="loading" :pagination="pagination" row-key="id" :scroll="{ x: 1440 }" @change="handleTableChange">
					<template #bodyCell="{ column, record }">
						<template v-if="column.dataIndex === 'rate'">
							{{ formatAmount(record.rate) }}
						</template>
						<template v-else-if="column.dataIndex === 'dispatch_rule_type'">
							{{ dispatchRuleOptions.find(
                  (item) => item.value === record.dispatch_rule_type,
                )?.label ?? '-'
              }}
						</template>
						<template v-else-if="column.dataIndex === 'status'">
							<Tag :color="getStatusColor(record.status)">{{ getStatusText(record.status) }}</Tag>
						</template>
						<template v-else-if="column.dataIndex === 'third_party_channels'">
							{{ record.third_party_channels?.length ?? 0 }}
						</template>
						<template v-else-if="column.dataIndex === 'action'">
							<Space>
								<Button type="link" size="small" @click="openAssign(record)">分配三方通道</Button>
								<Button type="link" size="small" @click="openEdit(record)">编辑</Button>
								<Popconfirm title="确认删除该自建通道？" @confirm="handleDelete(record)">
									<Button danger type="link" size="small">删除</Button>
								</Popconfirm>
							</Space>
						</template>
					</template>
				</Table>
			</Card>
		</Space>
		<Modal v-model:open="modalOpen" width="720px" :confirm-loading="submitting" :title="editingId ? '编辑自建通道' : '新增自建通道'" destroy-on-close @ok="handleSubmit">
			<Form layout="vertical">
				<Form.Item label="编码" required>
					<Input v-model:value="editForm.code" />
				</Form.Item>
				<Form.Item label="名称" required>
					<Input v-model:value="editForm.name" />
				</Form.Item>
				<Form.Item label="平台费率" required>
					<InputNumber v-model:value="editForm.rate" style="width: 100%" :min="0" :step="0.0001" />
				</Form.Item>
				<Form.Item label="分发规则">
					<Select v-model:value="editForm.dispatch_rule_type" :options="dispatchRuleOptions" />
				</Form.Item>
				<Form.Item label="分发扩展参数 JSON">
					<Input.TextArea v-model:value="editForm.dispatch_rule_value_text" :rows="4" />
				</Form.Item>
				<Form.Item label="状态">
					<Select v-model:value="editForm.status" :options="statusOptions" />
				</Form.Item>
				<Form.Item label="备注">
					<Input.TextArea v-model:value="editForm.remark" :rows="3" />
				</Form.Item>
			</Form>
		</Modal>
		<Modal v-model:open="assignOpen" width="960px" :confirm-loading="assignSubmitting" title="分配三方通道" destroy-on-close @ok="handleAssignSubmit">
			<Table :columns="assignColumns" :data-source="thirdPartyOptions" row-key="id" :pagination="false" :scroll="{ y: 420 }" :row-selection="{
          selectedRowKeys: selectedThirdPartyIds,
          onChange: handleAssignSelectionChange,
        }">
				<template #bodyCell="{ column, record }">
					<template v-if="column.dataIndex === 'supplier'">
						{{ record.supplier?.name ?? '-' }}
					</template>
					<template v-else-if="column.dataIndex === 'channelType'">
						{{ record.channelType?.name ?? '-' }}
					</template>
					<template v-else-if="column.dataIndex === 'weight'">
						<InputNumber v-if="selectedThirdPartyIds.includes(record.id)" v-model:value="assignMap[record.id]!.weight" :min="1" />
					</template>
					<template v-else-if="column.dataIndex === 'priority'">
						<InputNumber v-if="selectedThirdPartyIds.includes(record.id)" v-model:value="assignMap[record.id]!.priority" :min="1" />
					</template>
					<template v-else-if="column.dataIndex === 'status'">
						<Select v-if="selectedThirdPartyIds.includes(record.id)" v-model:value="assignMap[record.id]!.status" style="width: 120px" :options="statusOptions" />
					</template>
				</template>
			</Table>
		</Modal>
	</Page>
</template>