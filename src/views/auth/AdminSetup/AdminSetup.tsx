import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import Alert from '@/components/ui/Alert'
import Button from '@/components/ui/Button'
import ActionLink from '@/components/shared/ActionLink'
import Loading from '@/components/shared/Loading'
import AdminSetupForm from './components/AdminSetupForm'
import useTimeOutMessage from '@/utils/hooks/useTimeOutMessage'
import { apiSetupStatus } from '@/services/AuthService'

type AdminSetupProps = {
    signInUrl?: string
}

export const AdminSetupBase = ({
    signInUrl = '/sign-in',
}: AdminSetupProps) => {
    const [setupComplete, setSetupComplete] = useState(false)
    const [checkingStatus, setCheckingStatus] = useState(true)
    const [message, setMessage] = useTimeOutMessage()
    const navigate = useNavigate()

    useEffect(() => {
        let active = true

        const checkStatus = async () => {
            try {
                const status = await apiSetupStatus()
                if (!active) return
                if (status.systemInitialized || status.adminExists) {
                    navigate(signInUrl, { replace: true })
                    return
                }
            } catch (error) {
                setMessage('Unable to verify setup status. Please refresh.')
            } finally {
                if (active) {
                    setCheckingStatus(false)
                }
            }
        }

        checkStatus()

        return () => {
            active = false
        }
    }, [navigate, setMessage, signInUrl])

    if (checkingStatus) {
        return <Loading loading={true} className="min-h-[320px]" />
    }

    return (
        <div>
            <div className="mb-6 text-center">
                {setupComplete ? (
                    <>
                        <h3 className="mb-2">Admin setup complete</h3>
                        <p className="font-semibold heading-text">
                            You can now sign in with your admin email and password.
                        </p>
                    </>
                ) : (
                    <>
                        <h3 className="mb-2">Admin setup</h3>
                        <p className="font-semibold heading-text">
                            Create the first system administrator account.
                        </p>
                    </>
                )}
            </div>

            {message && (
                <Alert showIcon className="mb-4" type="danger">
                    <span className="break-all">{message}</span>
                </Alert>
            )}

            <AdminSetupForm
                setupComplete={setupComplete}
                setSetupComplete={setSetupComplete}
                setMessage={setMessage}
            >
                <Button
                    block
                    variant="solid"
                    type="button"
                    onClick={() => navigate(signInUrl)}
                >
                    Go to sign in
                </Button>
            </AdminSetupForm>

            {!setupComplete && (
                <div className="mt-4 text-center">
                    <span>Already set up? </span>
                    <ActionLink
                        to={signInUrl}
                        className="heading-text font-bold"
                        themeColor={false}
                    >
                        Sign in
                    </ActionLink>
                </div>
            )}
        </div>
    )
}

const AdminSetup = () => {
    return <AdminSetupBase />
}

export default AdminSetup
