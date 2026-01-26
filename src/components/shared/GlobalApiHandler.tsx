import { useEffect } from 'react'
import { toast, Notification } from '@/components/ui'

const GlobalApiHandler = () => {
    useEffect(() => {
        const handleForbidden = (event: any) => {
            const message = event.detail || 'Access Denied: You do not have permission for this action.'

            toast.push(
                <Notification title="Permission Denied" type="danger">
                    {message}
                </Notification>
            )
        }

        window.addEventListener('api-forbidden', handleForbidden)

        return () => {
            window.removeEventListener('api-forbidden', handleForbidden)
        }
    }, [])

    return null
}

export default GlobalApiHandler
