import { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Form, FormItem } from '@/components/ui/Form'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import Button from '@/components/ui/Button'
import { DynamicFormProps } from './types'

const DynamicForm = ({
    config,
    validationSchema,
    onSubmit,
    defaultValues = {},
    submitButtonLabel = 'Create',
    loading = false,
    mode = 'create', // 👈 NEW
}: DynamicFormProps) => {
    const isViewMode = mode === 'view'

    const {
        handleSubmit,
        reset,
        control,
        formState: { errors },
    } = useForm({
        defaultValues,
        resolver: validationSchema
            ? zodResolver(validationSchema as any)
            : undefined,
    })

    useEffect(() => {
        if (defaultValues) {
            reset(defaultValues)
        }
    }, [defaultValues, reset])

    return (
        <Form onSubmit={handleSubmit(onSubmit)}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {config.map((field) => {
                    const colSpanClass =
                        field.colSpan === 2
                            ? 'md:col-span-2'
                            : 'md:col-span-1'

                    return (
                        <div key={field.name} className={colSpanClass}>
                            <FormItem
                                label={field.label}
                                invalid={Boolean(errors[field.name])}
                                errorMessage={
                                    errors[field.name]?.message as string
                                }
                            >
                                <Controller
                                    name={field.name}
                                    control={control}
                                    render={({ field: controllerField }) => {
                                        // SELECT
                                        if (field.type === 'select') {
                                            return (
                                                <Select
                                                    options={field.options}
                                                    {...controllerField}
                                                    value={field.options?.filter(
                                                        (option) =>
                                                            option.value ===
                                                            controllerField.value
                                                    )}
                                                    onChange={(option: any) =>
                                                        controllerField.onChange(
                                                            option?.value
                                                        )
                                                    }
                                                    placeholder={
                                                        field.placeholder
                                                    }
                                                    isDisabled={
                                                        isViewMode ||
                                                        field.disabled
                                                    }
                                                />
                                            )
                                        }

                                        // INPUT / TEXTAREA
                                        return (
                                            <Input
                                                type={field.type}
                                                autoComplete="off"
                                                placeholder={
                                                    field.placeholder
                                                }
                                                disabled={
                                                    isViewMode ||
                                                    field.disabled
                                                }
                                                {...controllerField}
                                            />
                                        )
                                    }}
                                />
                            </FormItem>
                        </div>
                    )
                })}
            </div>

            {/* 👇 Button hidden in VIEW mode */}
            {mode !== 'view' && (
                <div className="flex justify-end mt-6">
                    <Button
                        variant="solid"
                        type="submit"
                        loading={loading}
                    >
                        {submitButtonLabel}
                    </Button>
                </div>
            )}
        </Form>
    )
}

export default DynamicForm
