import { ReactNode } from 'react'
import { ZodType } from 'zod'
import { FieldValues } from 'react-hook-form'

export type FieldType = 'text' | 'number' | 'email' | 'password' | 'select'

export interface SelectOption {
    label: string
    value: string | number
}

export interface FormFieldConfig {
    name: string
    label: string
    type: FieldType
    placeholder?: string
    options?: SelectOption[]
    colSpan?: 1 | 2
    disabled?: boolean
}

export interface DynamicCreateFormProps {
    config: FormFieldConfig[]
    validationSchema?: ZodType<FieldValues> // or ZodType<any> but ensure it validates to object
    onSubmit: (values: any) => void
    defaultValues?: any
    submitButtonLabel?: string
    loading?: boolean
}
