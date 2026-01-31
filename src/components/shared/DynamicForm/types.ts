import { ZodType } from 'zod'
import { FieldValues } from 'react-hook-form'

export type FieldType = // 🔹 DATE / DATETIME
    | 'text'
    | 'number'
    | 'email'
    | 'password'
    | 'select'
    | 'textarea'
    | 'date'
    | 'datetime'
    | 'checkbox'
    | 'radio'
    | 'file-paste'
    | 'section'
    | 'phone'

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
    loadOptions?: string
    colSpan?: 1 | 2
    disabled?: boolean
    rows?: number
    hidden?: (values: any) => boolean
    defaultValue?: any
    showAsterisk?: boolean
    maxLength?: number
    isCountry?: boolean
    isMulti?: boolean
    checkboxSelect?: boolean
    accept?: string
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
    onCancel?: () => void
    onFieldChange?: (fieldName: string, value: any, methods: { setValue: any, getValues: any }) => void
}
