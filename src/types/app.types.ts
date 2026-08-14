
export type MerchantAppStatus = {
    VALIDE: "VALIDE",
    DISABLED: "DISABLED"
    SUSPENDED: "SUSPENDED"

}

export interface ApiKey{
    id:string;
    key:string;
    secret?:string;
    credential_name?:string;
    environment?:string;
    created_at?:string;
    revoked_at?:string;
    expires_at?:string;
    last_usage?:string
}


export interface MerchantApp {
    id: string;
    workspace_id: string;
    name: string;
    code?: string;
    description?: string;
    environment: string;
    status: MerchantAppStatus;
    created_at: string;
    updated_at?: string;
    callback_url?: string;
    webhook_url?: string;
    timeout_seconds?: number;
    country_code?: string;
    currency?: string;
    logo_url?: string;
    created_by?: string;
    apiKeys?:ApiKey[]
}




