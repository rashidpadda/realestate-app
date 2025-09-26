export interface RegisterRequestInterface {
    userName: string;
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
    role: any;
    twoFAstatus: any
}

export interface LoginRequestInterface {
    userName: string;
    password: string;
    twoFactorCode?: string;
}

export interface LogoutRequestInterface {
    user_id: string;
    // int64 in proto maps to string in TypeScript
}






export interface Verify2FARequestInterface {
    token: string;
    otp: string;
}

export interface Generate2FARequestInterface {
    userId: string;
}

export interface ValidateTokenRequestInterface {
    token: string;
}

export interface RequestPasswordResetRequestInterface {
    email: string;
}

export interface ChangePasswordRequestInterface {
    userId: string;
    oldPassword: string;
    newPassword: string;
}

export interface VerifyEmailRequestInterface {
    token: string;
}

