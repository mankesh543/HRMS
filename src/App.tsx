import Theme from '@/components/template/Theme'
import Layout from '@/components/layouts'
import { AuthProvider } from '@/auth'
import Views from '@/views'
import './locales'
import { useFcmNotifications } from '@/hooks/useFcmNotifications'

function App() {
    // Initialize FCM notifications
    useFcmNotifications();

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
