import { requestClient } from '#/api/request';

export namespace AuthApi {
  /** 登录接口参数 */
  export interface LoginParams {
    password?: string;
    username?: string;
  }

  export interface LoginResult {
    accessToken: string;
  }

  export interface BackendAuthResult {
    admin: {
      id: number;
      name: string;
      status: string;
      username: string;
    };
    expires_in: number;
    token: string;
    token_type: string;
  }
}

/**
 * 登录
 */
export async function loginApi(data: AuthApi.LoginParams) {
  const result = await requestClient.post<AuthApi.BackendAuthResult>(
    '/auth/login',
    data,
  );

  return {
    accessToken: result.token,
  };
}

/**
 * 刷新accessToken
 */
export async function refreshTokenApi() {
  const result = await requestClient.post<AuthApi.BackendAuthResult>(
    '/auth/refresh',
  );

  return {
    accessToken: result.token,
  };
}

/**
 * 退出登录
 */
export async function logoutApi() {
  return requestClient.post('/auth/logout');
}

/**
 * 获取用户权限码
 */
export async function getAccessCodesApi() {
  return [];
}
