import { Form, FormItem } from '@/components/ui/Form'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import Select from '@/components/ui/Select'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

/* ================= TYPES ================= */

export type FieldType = 'text' | 'textarea' | 'select'

export interface GlobalField {
    name: string
    label: string
    type?: FieldType
    options?: { label: string; value: string }[]
    colSpan?: 1 | 2 // 🔥 layout control
}

interface GlobalFormProps {
    fields: GlobalField[]
    onSubmit: (data: Record<string, any>) => void
    submitText?: string
}

/* ================= VALIDATION ================= */

const buildSchema = (fields: GlobalField[]) => {
    const shape: Record<string, z.ZodTypeAny> = {}

    fields.forEach((field) => {
        shape[field.name] = z.string().min(1, 'Required')
    })

    return z.object(shape)
}

/* ================= COMPONENT ================= */

const GlobalForm = ({
    fields,
    onSubmit,
    submitText = 'Submit',
}: GlobalFormProps) => {
    const schema = buildSchema(fields)

    const {
        handleSubmit,
        control,
        formState: { errors },
    } = useForm<Record<string, any>>({
        defaultValues: fields.reduce((acc, field) => {
            acc[field.name] = ''
            return acc
        }, {} as Record<string, any>),
        resolver: zodResolver(schema),
    })

    return (
        <Form onSubmit={handleSubmit(onSubmit)}>
            {/* GRID WRAPPER */}
            <div className="grid grid-cols-2 gap-4">
                {fields.map((field) => (
                    <div
                        key={field.name}
                        className={
                            field.colSpan === 2
                                ? 'col-span-2'
                                : 'col-span-1'
                        }
                    >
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
                                render={({ field: f }) => {
                                    if (field.type === 'textarea') {
                                        return (
                                            <Input
                                                textArea
                                                autoComplete="off"
                                                {...f}
                                            />
                                        )
                                    }

                                    if (field.type === 'select') {
                                        return (
                                            <Select
                                                options={field.options}
                                                value={field.options?.find(
                                                    (o) =>
                                                        o.value === f.value,
                                                )}
                                                onChange={(val) =>
                                                    f.onChange(val?.value)
                                                }
                                            />
                                        )
                                    }

                                    return (
                                        <Input
                                            autoComplete="off"
                                            {...f}
                                        />
                                    )
                                }}
                            />
                        </FormItem>
                    </div>
                ))}
            </div>

            <Button
                block
                variant="solid"
                type="submit"
                className="mt-4"
            >
                {submitText}
            </Button>
        </Form>
    )
}

export default GlobalForm
