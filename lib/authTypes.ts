// 登入 API 請求內容（對應 secureaccount / securestring / isauthusercheck）。
export type LoginRequestPayload = {
  secureaccount: string;
  securestring: string;
  isauthusercheck: boolean;
};

// 權限按鈕資料模型。
export type PermissionButton = {
  code: string;
  menuCode: string;
  buttonName: string;
};

// 權限選單資料模型。
export type PermissionMenu = {
  code: string;
  menuName: string;
  parentCode: string | null;
  controllerRoute: string | null;
  sort: number;
  isMenu: boolean;
  buttons: PermissionButton[];
  isCollapse: boolean;
};

// 登入成功後 data 區塊模型（包含 token 與 menus 權限）。
export type AuthLoginData = {
  account: string;
  userName: string;
  accessToken: string;
  accessTokenExpiresAt: string;
  refreshToken: string;
  refreshTokenExpiresAt: string;
  menus: PermissionMenu[];
  permissionVersion: number;
};

// 後端登入 API 回傳模型（對應既有 JSON 包裝格式）。
export type AuthLoginApiResponse = {
  data: AuthLoginData | null;
  total_count: number | null;
  messages: string[];
  succeeded: boolean;
  status_code: number;
  trace_id: string;
  timestamp: string;
  error_message: string;
  error_description: string[];
};
