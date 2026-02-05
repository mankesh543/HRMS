import { useState } from 'react'
import Alert from '@/components/ui/Alert'
import Button from '@/components/ui/Button'
import ActionLink from '@/components/shared/ActionLink'
import SetPasswordForm from './components/SetPasswordForm'
import useTimeOutMessage from '@/utils/hooks/useTimeOutMessage'
import { useNavigate } from 'react-router'

type SetPasswordProps = {
    signInUrl?: string
}

export const SetPasswordBase = ({
    signInUrl = '/sign-in',
}: SetPasswordProps) => {
    const [setComplete, setSetComplete] = useState(false)
    const [message, setMessage] = useTimeOutMessage()
    const navigate = useNavigate()

    const handleContinue = () => {
        navigate(signInUrl)
    }

    return (
        <div>
            <div className="mb-6">
                {setComplete ? (
                    <>
                        <h3 className="mb-1">Setup done</h3>
                        <p className="font-semibold heading-text">
                            Your password has been successfully set.
                        </p>
                    </>
                ) : (
                    <>
                        <h3 className="mb-1">Set your password</h3>
                        <p className="font-semibold heading-text">
                            Please set your account password to continue.
                        </p>
                    </>
                )}
            </div>
            {message && (
                <Alert showIcon className="mb-4" type="danger">
                    <span className="break-all">{message}</span>
                </Alert>
            )}
            <SetPasswordForm
                setComplete={setComplete}
                setMessage={setMessage}
                setSetComplete={setSetComplete}
            >
                <Button
                    block
                    variant="solid"
                    type="button"
                    onClick={handleContinue}
                >
                    Continue
                </Button>
            </SetPasswordForm>
            {!setComplete && (
                <div className="mt-4 text-center">
                    <span>Back to </span>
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

const SetPassword = () => {
    return <SetPasswordBase />
}

export default SetPassword
