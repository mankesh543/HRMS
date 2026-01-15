import { useState } from 'react'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { FormItem, Form } from '@/components/ui/Form'
import { useAuth } from '@/auth'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import type { CommonProps } from '@/@types/common'

interface OtpFormProps extends CommonProps {
    disableSubmit?: boolean
    setMessage?: (message: string) => void
}

type OtpFormSchema = {
    otp: string
}

const validationSchema = z.object({
    otp: z
        .string()
        .min(4, { message: 'Please enter OTP' }),
})

const OtpForm = (props: OtpFormProps) => {
    const [isSubmitting, setSubmitting] = useState<boolean>(false)

    const { disableSubmit = false, className, setMessage } = props

    const {
        handleSubmit,
        formState: { errors },
        control,
    } = useForm<OtpFormSchema>({
        defaultValues: {
            otp: '',
        },
        resolver: zodResolver(validationSchema),
    })

    const { authStep, verifyLoginOtp, verifyRegistrationOtp } = useAuth()

    const onVerifyOtp = async (values: OtpFormSchema) => {
        if (disableSubmit) return

        setSubmitting(true)

        let result

        if (authStep === 'OTP_LOGIN') {
            result = await verifyLoginOtp(values)
        } else if (authStep === 'OTP_REGISTRATION') {
            result = await verifyRegistrationOtp(values)
        } else {
            // Fallback or error
            result = { success: false, message: 'Invalid authentication step' }
        }

        if (!result.success) {
            setMessage?.(result.message || 'Invalid OTP')
        }

        setSubmitting(false)
    }

    return (
        <div className={className}>
            <Form onSubmit={handleSubmit(onVerifyOtp)}>
                <FormItem
                    label="One Time Password"
                    invalid={Boolean(errors.otp)}
                    errorMessage={errors.otp?.message}
                >
                    <Controller
                        name="otp"
                        control={control}
                        render={({ field }) => (
                            <Input
                                type="text"
                                placeholder="Enter OTP"
                                autoComplete="off"
                                {...field}
                            />
                        )}
                    />
                </FormItem>

                <Button
                    block
                    loading={isSubmitting}
                    variant="solid"
                    type="submit"
                >
                    {isSubmitting ? 'Verifying...' : 'Verify OTP'}
                </Button>
            </Form>
        </div>
    )
}

export default OtpForm
