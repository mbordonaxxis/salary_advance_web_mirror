export const USE_MOCK = (process.env.NEXT_PUBLIC_USE_MOCK || 'true').toLowerCase() === 'true'
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8082/api/v1'
export const TENANT_ID = process.env.NEXT_PUBLIC_TENANT_ID || 'a5e2a598-d165-4be7-94f9-bfd347704a7f' 