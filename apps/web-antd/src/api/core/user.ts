import type { UserInfo } from '@vben/types';

import { requestClient } from '#/api/request';

/**
 * 获取用户信息
 */
export async function getUserInfoApi() {
	const data = await requestClient.get<{
		id : number;
		name : string;
		status : string;
		username : string;
	}>('/auth/me');

	const userInfo : UserInfo = {
		avatar: '',
		desc: data.status === 'enabled' ? '系统管理员' : '已停用管理员',
		homePath: '/dashboard/overview',
		realName: data.name,
		roles: [],
		token: '',
		userId: String(data.id),
		username: data.username,
	};

	return userInfo;
}