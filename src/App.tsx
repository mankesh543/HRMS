import Theme from '@/components/template/Theme'
import Layout from '@/components/layouts'
import { AuthProvider } from '@/auth'
import Views from '@/views'
import appConfig from './configs/app.config'
import './locales'

import { useState, useEffect } from 'react'

function App() {
    const [mockReady, setMockReady] = useState(!appConfig.enableMock)

    useEffect(() => {
        if (appConfig.enableMock) {
            import('./mock').then(() => {
                setMockReady(true)
            })
        }
    }, [])

    if (!mockReady) {
        return null // or a loading spinner
    }

    return (
        <Theme>
            <AuthProvider>
                <Layout>
                    <Views />
                </Layout>
            </AuthProvider>
        </Theme>
    )
}

export default App
