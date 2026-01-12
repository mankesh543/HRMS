import { ZodType } from 'zod'
import { FieldValues } from 'react-hook-form'

/* ================= FIELD TYPES ================= */

export type FieldType =
    | 'text'
    | 'number'
    | 'email'
    | 'password'
    | 'select'
    | 'textarea'   // 👈 ADDED (important)

/* ================= SELECT OPTION ================= */

export interface SelectOption {
    label: string
    value: string | number
}

/* ================= FIELD CONFIG ================= */

export interface FormFieldConfig {
    name: string
    label: string
    type?: FieldType          // optional → default 'text'
    placeholder?: string
    options?: SelectOption[]  // only for select
    colSpan?: 1 | 2
    disabled?: boolean        // field-level disable
}

/* ================= FORM MODE ================= */

export type FormMode = 'create' | 'view' | 'edit'

/* ================= DYNAMIC FORM PROPS ================= */

export interface DynamicFormProps {
    config: FormFieldConfig[]
    validationSchema?: ZodType<FieldValues>
    onSubmit: (values: any) => void
    defaultValues?: Record<string, any>
    submitButtonLabel?: string
    loading?: boolean
    mode?: FormMode           // 👈 NEW (create | view | edit)
}
