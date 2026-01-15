import Theme from '@/components/template/Theme'
import Layout from '@/components/layouts'
import { AuthProvider } from '@/auth'
import Views from '@/views'
import './locales'

function App() {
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
