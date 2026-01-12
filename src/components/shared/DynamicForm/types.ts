import { ZodType } from 'zod'
import { FieldValues } from 'react-hook-form'

export type FieldType =
    | 'text'
    | 'number'
    | 'email'
    | 'password'
    | 'select'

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
    validationSchema?: ZodType<FieldValues>
    onSubmit: (values: any) => void
    defaultValues?: Record<string, any>
    submitButtonLabel?: string
    loading?: boolean

    /** 👇 THIS WAS MISSING */
    mode?: 'create' | 'edit' | 'view'
}
