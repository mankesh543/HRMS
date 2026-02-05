import { useState, useEffect } from 'react'
import Button from '@/components/ui/Button'
import { FormItem, Form } from '@/components/ui/Form'
import PasswordInput from '@/components/shared/PasswordInput'
import { apiSetPassword } from '@/services/AuthService'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useLocation } from 'react-router-dom'
import type { CommonProps } from '@/@types/common'

interface SetPasswordFormProps extends CommonProps {
    setComplete: boolean
    setSetComplete?: (complete: boolean) => void
    setMessage?: (message: string) => void
}

type SetPasswordFormSchema = {
    password: string
    confirmPassword: string
}

const validationSchema = z
    .object({
        password: z.string()
            .min(8, 'Password must be at least 8 characters')
            .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
            .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
            .regex(/[0-9]/, 'Password must contain at least one number')
            .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
        confirmPassword: z.string().min(1, 'Confirm Password Required'),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: 'Your passwords do not match',
        path: ['confirmPassword'],
    })

const SetPasswordForm = (props: SetPasswordFormProps) => {
    const [isSubmitting, setSubmitting] = useState<boolean>(false)
    const location = useLocation()

    const { className, setMessage, setSetComplete, setComplete, children } =
        props

    const {
        handleSubmit,
        formState: { errors },
        control,
    } = useForm<SetPasswordFormSchema>({
        resolver: zodResolver(validationSchema),
    })

    const onSetPassword = async (values: SetPasswordFormSchema) => {
        const { password } = values

        // Parse token and email from URL
        const params = new URLSearchParams(location.search)
        const token = params.get('token')
        const email = params.get('email')

        if (!token || !email) {
            setMessage?.('Missing token or email in URL')
            return
        }

        setSubmitting(true)
        try {
            const resp = await apiSetPassword<any>({
                password,
                token,
                email
            })
            if (resp) {
                setSetComplete?.(true)
            }
        } catch (errors: any) {
            setMessage?.(
                errors?.response?.data?.message || 'Failed to set password'
            )
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className={className}>
            {!setComplete ? (
                <Form onSubmit={handleSubmit(onSetPassword)}>
                    <FormItem
                        label="Password"
                        invalid={Boolean(errors.password)}
                        errorMessage={errors.password?.message}
                    >
                        <Controller
                            name="password"
                            control={control}
                            render={({ field }) => (
                                <PasswordInput
                                    autoComplete="off"
                                    placeholder="••••••••••••"
                                    {...field}
                                />
                            )}
                        />
                    </FormItem>
                    <FormItem
                        label="Confirm Password"
                        invalid={Boolean(errors.confirmPassword)}
                        errorMessage={errors.confirmPassword?.message}
                    >
                        <Controller
                            name="confirmPassword"
                            control={control}
                            render={({ field }) => (
                                <PasswordInput
                                    autoComplete="off"
                                    placeholder="Confirm Password"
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
                        {isSubmitting ? 'Submiting...' : 'Set Password'}
                    </Button>
                </Form>
            ) : (
                <>{children}</>
            )}
        </div>
    )
}

export default SetPasswordForm
