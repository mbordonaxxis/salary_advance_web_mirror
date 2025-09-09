export const USE_MOCK = (process.env.NEXT_PUBLIC_USE_MOCK || 'false').toLowerCase() === 'false'
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'
export const TENANT_ID = process.env.NEXT_PUBLIC_TENANT_ID || 'a5e2a598-d165-4be7-94f9-bfd347704a7f' 