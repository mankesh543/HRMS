export type AppConfig = {
    apiPrefix: string
    apiBaseUrl: string
    authenticatedEntryPath: string
    unAuthenticatedEntryPath: string
    locale: string
    accessTokenPersistStrategy: 'localStorage' | 'sessionStorage' | 'cookies'
    enableMock: boolean
    activeNavTranslation: boolean
}

const appConfig: AppConfig = {
    apiPrefix: '/api/v1',
    apiBaseUrl: (import.meta.env.VITE_API_BASE_URL as string) || '',
    authenticatedEntryPath: '/dashboards/ecommerce',
    unAuthenticatedEntryPath: '/sign-in',
    locale: 'en',
    accessTokenPersistStrategy: (import.meta.env.VITE_ACCESS_TOKEN_PERSIST_STRATEGY as 'localStorage' | 'sessionStorage' | 'cookies') || 'localStorage',
    enableMock: import.meta.env.VITE_ENABLE_MOCK === 'true', // Enabled by environment variable
    activeNavTranslation: true,
}

export default appConfig
