import { requestClient } from '#/api/request';

export namespace AggPayApi {
	export type Status = 'disabled' | 'enabled';
	export type CollectionRuleType = 'fixed' | 'range';
	export type DispatchRuleType =
		| 'manual_weight'
		| 'rate_asc'
		| 'stable_first';
	export type OrderStatus = 'failed' | 'paid' | 'pending' | 'success';
	export type NotifyStatus = 'failed' | 'pending' | 'success';

	export interface OptionItem {
		label : string;
		value : number | string;
	}

	export interface FormPayload {
		[key : string] : any;
	}

	export interface ListQuery {
		channel_type_id ?: number;
		end_date ?: string;
		keyword ?: string;
		merchant_id ?: number;
		notify_status ?: NotifyStatus;
		page ?: number;
		per_page ?: number;
		start_date ?: string;
		status ?: OrderStatus | Status;
		supplier_id ?: number;
	}

	export interface PaginatedResult<T> {
		items : T[];
		total : number;
	}

	export interface PaginationEnvelope<T> {
		current_page : number;
		data : T[];
		per_page : number;
		total : number;
	}

	export interface DashboardOverview {
		aggregate_channel_count : number;
		merchant_count : number;
		supplier_count : number;
		today_order_count : number;
		today_success_amount : string;
		today_success_rate : number;
	}

	export interface Supplier {
		code : string;
		created_at ?: string;
		id : number;
		name : string;
		remark ?: string;
		status : Status;
		today_settlement_amount ?: string;
		today_success_amount ?: string;
		total_balance ?: string;
		updated_at ?: string;
	}

	export interface ChannelType {
		code : string;
		created_at ?: string;
		id : number;
		name : string;
		sort ?: number;
		status : Status;
		updated_at ?: string;
	}

	export interface ThirdPartyChannel {
		callback_config_json ?: Record<string, unknown> | unknown[];
		channel_type_id : number;
		channelType ?: ChannelType;
		code : string;
		collection_rule_type : CollectionRuleType;
		config_json ?: Record<string, unknown> | unknown[];
		credit_limit ?: string;
		fixed_amount ?: string;
		id : number;
		max_amount ?: string;
		min_amount ?: string;
		name : string;
		prepaid_balance ?: string;
		rate : string;
		remark ?: string;
		status : Status;
		success_rate_day ?: string;
		success_rate_hour ?: string;
		supplier ?: Supplier;
		supplier_id : number;
		updated_at ?: string;
	}

	export interface AggregateChannelRelation {
		pivot ?: {
			priority ?: number;
			status ?: Status;
			weight ?: number;
		};
	}

	export interface AggregateChannel {
		code : string;
		dispatch_rule_type : DispatchRuleType;
		dispatch_rule_value ?: Record<string, unknown> | unknown[];
		id : number;
		merchants ?: Merchant[];
		name : string;
		rate : string;
		remark ?: string;
		status : Status;
		third_party_channels ?: Array<ThirdPartyChannel & AggregateChannelRelation>;
		updated_at ?: string;
	}

	export interface MerchantAggregateChannel {
		pivot ?: {
			merchant_rate ?: string;
			status ?: Status;
		};
	}

	export interface Merchant {
		account : string;
		aggregate_channels ?: Array<AggregateChannel & MerchantAggregateChannel>;
		balance ?: string;
		code : string;
		contact_name ?: string;
		contact_phone ?: string;
		id : number;
		industry ?: string;
		name : string;
		remark ?: string;
		settlement_amount ?: string;
		status : Status;
		updated_at ?: string;
	}

	export interface SupplierReceipt {
		created_at ?: string;
		id : number;
		occurred_at : string;
		remark ?: string;
		serial_no ?: string;
		settlement_amount : string;
		supplier ?: Supplier;
		supplier_id : number;
	}

	export interface MerchantSettlement {
		created_at ?: string;
		id : number;
		merchant ?: Merchant;
		merchant_id : number;
		occurred_at : string;
		payable_amount ?: string;
		remark ?: string;
		serial_no ?: string;
		settlement_amount : string;
	}

	export interface SupplierStatistic {
		balance_snapshot : string;
		created_at ?: string;
		id : number;
		settlement_amount : string;
		statistic_date : string;
		success_amount : string;
		success_order_count : number;
		supplier ?: Supplier;
		supplier_fee : string;
		supplier_id : number;
	}

	export interface MerchantStatistic {
		balance_snapshot : string;
		created_at ?: string;
		id : number;
		merchant ?: Merchant;
		merchant_fee : string;
		merchant_id : number;
		payable_amount : string;
		settlement_amount : string;
		statistic_date : string;
		success_amount : string;
		success_order_count : number;
	}

	export interface PayOrderLog {
		created_at ?: string;
		event_type : string;
		id : number;
		message ?: string;
		payload ?: Record<string, unknown> | unknown[];
	}

	export interface PayOrder {
		aggregateChannel ?: AggregateChannel;
		aggregate_channel_id ?: number;
		amount : string;
		callback_payload ?: Record<string, unknown> | unknown[];
		channelType ?: ChannelType;
		channel_order_no ?: string;
		channel_type_id ?: number;
		created_at ?: string;
		id : number;
		is_manual_reissue ?: boolean;
		logs ?: PayOrderLog[];
		merchant ?: Merchant;
		merchant_fee ?: string;
		merchant_id : number;
		merchant_order_no : string;
		merchant_rate ?: string;
		notify_at ?: string;
		notify_status : NotifyStatus;
		notify_url ?: string;
		order_no : string;
		paid_at ?: string;
		platform_profit ?: string;
		remark ?: string;
		request_payload ?: Record<string, unknown> | unknown[];
		return_url ?: string;
		status : OrderStatus;
		supplier_fee ?: string;
		supplier_rate ?: string;
		thirdPartyChannel ?: ThirdPartyChannel;
		third_party_channel_id ?: number;
		updated_at ?: string;
	}

	export interface OpenPayCreatePayload {
		aggregate_channel_code : string;
		amount : number;
		merchant_account : string;
		merchant_order_no : string;
		notify_url ?: string;
		return_url ?: string;
		sign : string;
	}

	export interface OpenPayCreateResult {
		amount : string;
		merchant_fee : string;
		merchant_order_no : string;
		order_no : string;
		status : OrderStatus;
	}

	export interface OpenPayQueryPayload {
		merchant_account : string;
		merchant_order_no ?: string;
		order_no ?: string;
		sign : string;
	}

	export interface OpenPayQueryResult {
		amount : string;
		merchant_order_no : string;
		notify_status : NotifyStatus;
		order_no : string;
		paid_at ?: string;
		status : OrderStatus;
	}
}

function toPaginatedResult<T>(
	data : AggPayApi.PaginationEnvelope<T>,
) : AggPayApi.PaginatedResult<T> {
	return {
		items: data.data ?? [],
		total: data.total ?? 0,
	};
}

function withPagination(params : AggPayApi.ListQuery = {}) {
	return {
		...params,
		per_page: params.per_page ?? 15,
	};
}

export async function getDashboardOverview() {
	return requestClient.get<AggPayApi.DashboardOverview>('/dashboard/overview');
}

export async function listSuppliers(params : AggPayApi.ListQuery = {}) {
	const data = await requestClient.get<
		AggPayApi.PaginationEnvelope<AggPayApi.Supplier>
	>('/suppliers', {
		params: withPagination(params),
	});
	return toPaginatedResult(data);
}

export async function getSupplier(id : number | string) {
	return requestClient.get<AggPayApi.Supplier>(`/suppliers/${id}`);
}

export async function createSupplier(data : AggPayApi.FormPayload) {
	return requestClient.post('/suppliers', data);
}

export async function updateSupplier(
	id : number | string,
	data : AggPayApi.FormPayload,
) {
	return requestClient.put(`/suppliers/${id}`, data);
}

export async function deleteSupplier(id : number | string) {
	return requestClient.delete(`/suppliers/${id}`);
}

export async function listChannelTypes(params : AggPayApi.ListQuery = {}) {
	const data = await requestClient.get<
		AggPayApi.PaginationEnvelope<AggPayApi.ChannelType>
	>('/channel-types', {
		params: withPagination(params),
	});
	return toPaginatedResult(data);
}

export async function getChannelType(id : number | string) {
	return requestClient.get<AggPayApi.ChannelType>(`/channel-types/${id}`);
}

export async function createChannelType(data : AggPayApi.FormPayload) {
	return requestClient.post('/channel-types', data);
}

export async function updateChannelType(
	id : number | string,
	data : AggPayApi.FormPayload,
) {
	return requestClient.put(`/channel-types/${id}`, data);
}

export async function deleteChannelType(id : number | string) {
	return requestClient.delete(`/channel-types/${id}`);
}

export async function listThirdPartyChannels(params : AggPayApi.ListQuery = {}) {
	const data = await requestClient.get<
		AggPayApi.PaginationEnvelope<AggPayApi.ThirdPartyChannel>
	>('/third-party-channels', {
		params: withPagination(params),
	});
	return toPaginatedResult(data);
}

export async function getThirdPartyChannel(id : number | string) {
	return requestClient.get<AggPayApi.ThirdPartyChannel>(
		`/third-party-channels/${id}`,
	);
}

export async function createThirdPartyChannel(data : AggPayApi.FormPayload) {
	return requestClient.post('/third-party-channels', data);
}

export async function updateThirdPartyChannel(
	id : number | string,
	data : AggPayApi.FormPayload,
) {
	return requestClient.put(`/third-party-channels/${id}`, data);
}

export async function deleteThirdPartyChannel(id : number | string) {
	return requestClient.delete(`/third-party-channels/${id}`);
}

export async function listAggregateChannels(params : AggPayApi.ListQuery = {}) {
	const data = await requestClient.get<
		AggPayApi.PaginationEnvelope<AggPayApi.AggregateChannel>
	>('/aggregate-channels', {
		params: withPagination(params),
	});
	return toPaginatedResult(data);
}

export async function getAggregateChannel(id : number | string) {
	return requestClient.get<AggPayApi.AggregateChannel>(
		`/aggregate-channels/${id}`,
	);
}

export async function createAggregateChannel(data : AggPayApi.FormPayload) {
	return requestClient.post('/aggregate-channels', data);
}

export async function updateAggregateChannel(
	id : number | string,
	data : AggPayApi.FormPayload,
) {
	return requestClient.put(`/aggregate-channels/${id}`, data);
}

export async function deleteAggregateChannel(id : number | string) {
	return requestClient.delete(`/aggregate-channels/${id}`);
}

export async function assignAggregateThirdPartyChannels(
	id : number | string,
	channels : Array<{
		priority ?: number;
		status ?: AggPayApi.Status;
		third_party_channel_id : number;
		weight ?: number;
	}>,
) {
	return requestClient.post(
		`/aggregate-channels/${id}/assign-third-party-channels`,
		{ channels },
	);
}

export async function listMerchants(params : AggPayApi.ListQuery = {}) {
	const data = await requestClient.get<
		AggPayApi.PaginationEnvelope<AggPayApi.Merchant>
	>('/merchants', {
		params: withPagination(params),
	});
	return toPaginatedResult(data);
}

export async function getMerchant(id : number | string) {
	return requestClient.get<AggPayApi.Merchant>(`/merchants/${id}`);
}

export async function createMerchant(data : AggPayApi.FormPayload) {
	return requestClient.post('/merchants', data);
}

export async function updateMerchant(
	id : number | string,
	data : AggPayApi.FormPayload,
) {
	return requestClient.put(`/merchants/${id}`, data);
}

export async function deleteMerchant(id : number | string) {
	return requestClient.delete(`/merchants/${id}`);
}

export async function assignMerchantChannels(
	id : number | string,
	channels : Array<{
		aggregate_channel_id : number;
		merchant_rate ?: number;
		status ?: AggPayApi.Status;
	}>,
) {
	return requestClient.post(`/merchants/${id}/assign-channels`, { channels });
}

export async function listMerchantOrders(
	merchantId : number | string,
	params : AggPayApi.ListQuery = {},
) {
	const data = await requestClient.get<
		AggPayApi.PaginationEnvelope<AggPayApi.PayOrder>
	>(`/merchants/${merchantId}/orders`, {
		params: withPagination(params),
	});
	return toPaginatedResult(data);
}

export async function listSupplierReceipts(params : AggPayApi.ListQuery = {}) {
	const data = await requestClient.get<
		AggPayApi.PaginationEnvelope<AggPayApi.SupplierReceipt>
	>('/supplier-receipts', {
		params: withPagination(params),
	});
	return toPaginatedResult(data);
}

export async function createSupplierReceipt(data : AggPayApi.FormPayload) {
	return requestClient.post('/supplier-receipts', data);
}

export async function listMerchantSettlements(
	params : AggPayApi.ListQuery = {},
) {
	const data = await requestClient.get<
		AggPayApi.PaginationEnvelope<AggPayApi.MerchantSettlement>
	>('/merchant-settlements', {
		params: withPagination(params),
	});
	return toPaginatedResult(data);
}

export async function createMerchantSettlement(data : AggPayApi.FormPayload) {
	return requestClient.post('/merchant-settlements', data);
}

export async function listSupplierStatistics(
	params : AggPayApi.ListQuery = {},
) {
	const data = await requestClient.get<
		AggPayApi.PaginationEnvelope<AggPayApi.SupplierStatistic>
	>('/statistics/suppliers', {
		params: withPagination(params),
	});
	return toPaginatedResult(data);
}

export async function listMerchantStatistics(
	params : AggPayApi.ListQuery = {},
) {
	const data = await requestClient.get<
		AggPayApi.PaginationEnvelope<AggPayApi.MerchantStatistic>
	>('/statistics/merchants', {
		params: withPagination(params),
	});
	return toPaginatedResult(data);
}

export async function listPayOrders(params : AggPayApi.ListQuery = {}) {
	const data = await requestClient.get<
		AggPayApi.PaginationEnvelope<AggPayApi.PayOrder>
	>('/pay-orders', {
		params: withPagination(params),
	});
	return toPaginatedResult(data);
}

export async function getPayOrder(id : number | string) {
	return requestClient.get<AggPayApi.PayOrder>(`/pay-orders/${id}`);
}

export async function manualReissuePayOrder(
	id : number | string,
	remark ?: string,
) {
	return requestClient.post(`/pay-orders/${id}/manual-reissue`, { remark });
}

export async function createOpenPayOrder(
	data : AggPayApi.OpenPayCreatePayload,
) {
	return requestClient.post<AggPayApi.OpenPayCreateResult>(
		'/open/pay/create',
		data,
	);
}

export async function queryOpenPayOrder(data : AggPayApi.OpenPayQueryPayload) {
	return requestClient.post<AggPayApi.OpenPayQueryResult>(
		'/open/pay/query',
		data,
	);
}

export async function getSupplierOptionsAll() {
	const data = await requestClient.get<
		AggPayApi.PaginationEnvelope<AggPayApi.Supplier>
	>('/suppliers', {
		params: { per_page: 100 },
	});
	return data.data.map((item) => ({
		label: `${item.name} (${item.code})`,
		value: item.id,
	}));
}

export async function getSupplierOptions() {
	const data = await requestClient.get<
		AggPayApi.PaginationEnvelope<AggPayApi.Supplier>
	>('/suppliers', {
		params: { per_page: 100, status: 'enabled' },
	});
	return data.data.map((item) => ({
		label: `${item.name} (${item.code})`,
		value: item.id,
	}));
}

export async function getChannelTypeOptions() {
	const data = await requestClient.get<
		AggPayApi.PaginationEnvelope<AggPayApi.ChannelType>
	>('/channel-types', {
		params: { per_page: 100, status: 'enabled' },
	});
	return data.data.map((item) => ({
		label: `${item.name} (${item.code})`,
		value: item.id,
	}));
}

export async function getChannelTypeOptionsAll() {
	const data = await requestClient.get<
		AggPayApi.PaginationEnvelope<AggPayApi.ChannelType>
	>('/channel-types', {
		params: { per_page: 100 },
	});
	return data.data.map((item) => ({
		label: `${item.name} (${item.code})`,
		value: item.id,
	}));
}

export async function getAggregateChannelOptions() {
	const data = await requestClient.get<
		AggPayApi.PaginationEnvelope<AggPayApi.AggregateChannel>
	>('/aggregate-channels', {
		params: { per_page: 100 },
	});
	return data.data.map((item) => ({
		label: `${item.name} (${item.code})`,
		value: item.id,
	}));
}

export async function getMerchantOptions() {
	const data = await requestClient.get<
		AggPayApi.PaginationEnvelope<AggPayApi.Merchant>
	>('/merchants', {
		params: { per_page: 100 },
	});
	return data.data.map((item) => ({
		label: `${item.name} (${item.account})`,
		value: item.id,
	}));
}