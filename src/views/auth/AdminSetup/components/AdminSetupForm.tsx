import { useState } from 'react'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { FormItem, Form } from '@/components/ui/Form'
import PasswordInput from '@/components/shared/PasswordInput'
import { apiSetupAdmin } from '@/services/AuthService'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import type { CommonProps } from '@/@types/common'

interface AdminSetupFormProps extends CommonProps {
    setupComplete: boolean
    setSetupComplete?: (complete: boolean) => void
    setMessage?: (message: string) => void
}

type AdminSetupFormSchema = {
    email: string
    password: string
    confirmPassword: string
}

const validationSchema = z.object({
    email: z
        .string()
        .min(1, { message: 'Please enter your email' })
        .email('Invalid email address'),
    password: z
        .string()
        .min(8, { message: 'Password must be at least 8 characters' })
        .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
        .regex(/[0-9]/, 'Password must contain at least one number')
        .regex(
            /[^A-Za-z0-9]/,
            'Password must contain at least one special character',
        ),
    confirmPassword: z.string().min(1, 'Confirm Password Required'),
}).refine((data) => data.password === data.confirmPassword, {
    message: 'Your passwords do not match',
    path: ['confirmPassword'],
})

const AdminSetupForm = (props: AdminSetupFormProps) => {
    const [isSubmitting, setSubmitting] = useState<boolean>(false)

    const { className, setupComplete, setSetupComplete, setMessage, children } =
        props

    const {
        handleSubmit,
        formState: { errors },
        control,
    } = useForm<AdminSetupFormSchema>({
        resolver: zodResolver(validationSchema),
        defaultValues: {
            email: '',
            password: '',
            confirmPassword: '',
        },
    })

    const onSetupAdmin = async (values: AdminSetupFormSchema) => {
        setSubmitting(true)

        try {
            const payload = {
                email: values.email.trim(),
                password: values.password,
            }

            await apiSetupAdmin(payload)
            setSetupComplete?.(true)
        } catch (error) {
            setMessage?.(
                typeof error === 'string'
                    ? error
                    : (error as any)?.response?.data?.message ||
                          'Failed to create admin',
            )
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className={className}>
            {!setupComplete ? (
                <Form onSubmit={handleSubmit(onSetupAdmin)}>
                    <FormItem
                        label="Admin Email"
                        invalid={Boolean(errors.email)}
                        errorMessage={errors.email?.message}
                    >
                        <Controller
                            name="email"
                            control={control}
                            render={({ field }) => (
                                <Input
                                    type="email"
                                    placeholder="Admin Email"
                                    autoComplete="off"
                                    {...field}
                                />
                            )}
                        />
                    </FormItem>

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
                                    placeholder="Password"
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
                        {isSubmitting ? 'Setting up...' : 'Create Admin'}
                    </Button>
                </Form>
            ) : (
                <>{children}</>
            )}
        </div>
    )
}

export default AdminSetupForm
