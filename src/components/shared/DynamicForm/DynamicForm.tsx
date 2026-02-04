import { useEffect, useMemo, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Form, FormItem } from '@/components/ui/Form'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import Button from '@/components/ui/Button'
import DatePicker from '@/components/ui/DatePicker'
import DateTimepicker from '@/components/ui/DatePicker/DateTimepicker'
import FilePasteUpload from '../FilePasteUpload'
import { DynamicCreateFormProps } from './types'
import InputGroup from '@/components/ui/InputGroup'
import { countryList } from '@/constants/countries.constant'
import Checkbox from '@/components/ui/Checkbox'
import { components } from 'react-select'
import type { OptionProps } from 'react-select'
import PasswordInput from '../PasswordInput'

const CheckboxOption = (props: any) => {
    const { children, isSelected, innerProps, isDisabled } = props
    return (
        <div
            {...innerProps}
            className={`flex items-center gap-3 px-3 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
            <Checkbox checked={isSelected} readOnly />
            <span className="font-semibold">{children}</span>
        </div>
    )
}

const CustomValueContainer = ({ children, ...props }: any) => {
    const { getValue, selectProps } = props
    const selected = getValue()
    const isSelected = selected && selected.length > 0
    const placeholder = selectProps.placeholder || 'Select...'

    return (
        <components.ValueContainer {...props}>
            <div className="flex items-center absolute pointer-events-none" style={{ left: '11px' }}>
                <span className={isSelected ? 'text-gray-900 dark:text-gray-100 font-semibold' : 'text-gray-400'}>
                    {isSelected ? `${selected.length} items selected` : placeholder}
                </span>
            </div>
            {children}
        </components.ValueContainer>
    )
}

const DynamicForm = ({
    config,
    validationSchema,
    onSubmit,
    defaultValues,
    submitButtonLabel = 'Create',
    loading = false,
    mode = 'create',
    onCancel,
    onFieldChange,
}: DynamicCreateFormProps) => {
    const navigate = useNavigate()
    const isViewMode = mode === 'view'

    // Merge field-level defaultValue from config with provided defaultValues
    const mergedDefaultValues = useMemo(() => {
        return config.reduce((acc, field) => {
            // If defaultValues already has this field, use it; otherwise use field.defaultValue
            if (defaultValues && defaultValues[field.name] !== undefined) {
                acc[field.name] = defaultValues[field.name]
            } else if (field.defaultValue !== undefined) {
                acc[field.name] = field.defaultValue
            }
            return acc
        }, {} as Record<string, any>)
    }, [config, defaultValues])

    const {
        handleSubmit,
        reset,
        control,
        setValue,
        getValues,
        watch,
        formState: { errors },
    } = useForm({
        defaultValues: mergedDefaultValues,
        resolver: validationSchema
            ? zodResolver(validationSchema as any)
            : undefined,
    })

    const formValues = watch()

    const lastDefaultValuesRef = useRef<any>(null)

    useEffect(() => {
        if (defaultValues && Object.keys(defaultValues).length > 0 && defaultValues !== lastDefaultValuesRef.current) {
            console.log('[DYNAMIC_FORM_DEBUG] Detected change in defaultValues prop, resetting form.')
            lastDefaultValuesRef.current = defaultValues
            reset(mergedDefaultValues)
        }
    }, [defaultValues, reset, mergedDefaultValues])


    const toTitleCase = (str: string) => {
        return str.toLowerCase().replace(/(?:^|\s|-)\S/g, (match) => match.toUpperCase())
    }

    const transformFormData = (data: Record<string, any>) => {
        const transformed = { ...data }
        Object.keys(transformed).forEach((key) => {
            const value = transformed[key]
            if (typeof value === 'string' && value.trim() !== '') {
                // Convert fields containing "code" to UPPERCASE
                if (key.toLowerCase().includes('code')) {
                    transformed[key] = value.toUpperCase()
                }
                // Convert other text fields to Title Case (excluding sensitive/technical fields)
                else if (
                    !['email', 'password', 'id', 'swrKey', 'assignedto', 'target'].some(ex => key.toLowerCase().includes(ex)) &&
                    !key.endsWith('Id') && // Avoid Transforming foreign key IDs
                    !key.toLowerCase().includes('status') // Usually Status is predefined
                ) {
                    transformed[key] = toTitleCase(value)
                }
            }
        })
        return transformed
    }

    const wrappedOnSubmit = (values: any) => {
        const cleanedValues = transformFormData(values)
        onSubmit(cleanedValues)
    }

    return (
        <Form onSubmit={handleSubmit(wrappedOnSubmit, (e) => console.log('Form Validation Errors:', e))}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {config.map((field) => {
                    if (field.hidden && typeof field.hidden === 'function' && field.hidden(formValues)) {
                        return null
                    }

                    if (field.type === 'section') {
                        return (
                            <div key={field.label} className="md:col-span-2 mt-4 mb-2">
                                <h4 className="font-bold">{field.label}</h4>
                            </div>
                        )
                    }

                    const colSpanClass =
                        field.colSpan === 2 ? 'md:col-span-2' : 'md:col-span-1'

                    return (
                        <div key={field.name} className={colSpanClass}>
                            <FormItem
                                label={field.label}
                                asterisk={field.showAsterisk}
                                invalid={Boolean(errors[field.name])}
                                errorMessage={errors[field.name]?.message as string}
                            >
                                <Controller
                                    name={field.name}
                                    control={control}
                                    render={({ field: controllerField }) => {
                                        // 🔹 SELECT
                                        if (field.type === 'select') {
                                            const options = field.isCountry && (!field.options || field.options.length === 0)
                                                ? countryList.map(c => ({ label: c.label, value: c.label }))
                                                : field.options || [];

                                            const getSelectValue = () => {
                                                if (field.isMulti) {
                                                    const values = Array.isArray(controllerField.value) ? controllerField.value : [];
                                                    return options.filter(opt => values.includes(opt.value));
                                                }
                                                return options.find(opt => opt.value === controllerField.value) || null;
                                            };

                                            return (
                                                <Select
                                                    isMulti={field.isMulti}
                                                    options={options}
                                                    value={getSelectValue()}
                                                    onChange={(newValue: any) => {
                                                        let val;
                                                        if (field.isMulti) {
                                                            val = newValue ? newValue.map((opt: any) => opt.value) : [];
                                                        } else {
                                                            val = newValue?.value;
                                                        }
                                                        controllerField.onChange(val)
                                                        if (onFieldChange) {
                                                            onFieldChange(field.name, val, { setValue, getValues })
                                                        }
                                                    }}
                                                    placeholder={field.placeholder}
                                                    isDisabled={isViewMode || field.disabled}
                                                    invalid={Boolean(errors[field.name])}
                                                    {...(field.checkboxSelect ? {
                                                        components: {
                                                            Option: CheckboxOption,
                                                            ValueContainer: CustomValueContainer,
                                                            MultiValue: () => null,
                                                            Placeholder: () => null,
                                                        },
                                                        hideSelectedOptions: false,
                                                        closeMenuOnSelect: false,
                                                        closeMenuOnBlur: true,
                                                        isSearchable: true,
                                                    } : {})}
                                                    {...(field.isCountry ? {
                                                        formatOptionLabel: (option: any) => {
                                                            const country = countryList.find(c => c.label === option.label || c.value === option.value);
                                                            const flagCode = country ? country.value.toLowerCase() : 'in';
                                                            return (
                                                                <div className="flex items-center gap-3">
                                                                    <div className="w-[20px] h-[20px] rounded-full overflow-hidden flex-shrink-0 border border-gray-100">
                                                                        <img
                                                                            alt={option.label}
                                                                            src={`https://flagcdn.com/w80/${flagCode}.png`}
                                                                            className="w-full h-full object-cover"
                                                                        />
                                                                    </div>
                                                                    <span className="font-medium text-gray-700 dark:text-gray-200">{option.label}</span>
                                                                </div>
                                                            );
                                                        }
                                                    } : {})}
                                                />
                                            )
                                        }

                                        // 🔹 PHONE (NEW)
                                        if (field.type === 'phone') {
                                            const phoneOptions = countryList.map(c => ({
                                                label: c.dialCode.trim(),
                                                value: c.value,
                                                dialCode: c.dialCode.trim()
                                            }))
                                            return (
                                                <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
                                                    <div className="w-full sm:w-[140px] flex-shrink-0">
                                                        <Select
                                                            options={phoneOptions}
                                                            defaultValue={phoneOptions.find(o => o.value === 'IN')}
                                                            formatOptionLabel={(option: any) => (
                                                                <div className="flex items-center gap-2">
                                                                    <div className="w-[20px] h-[20px] rounded-full overflow-hidden flex-shrink-0 border border-gray-100">
                                                                        <img
                                                                            alt={option.label}
                                                                            src={`https://flagcdn.com/w80/${option.value.toLowerCase()}.png`}
                                                                            className="w-full h-full object-cover"
                                                                        />
                                                                    </div>
                                                                    <span className="font-medium">{option.label}</span>
                                                                </div>
                                                            )}
                                                            components={{
                                                                IndicatorSeparator: () => null
                                                            }}
                                                        />
                                                    </div>
                                                    <Input
                                                        {...controllerField}
                                                        placeholder={field.placeholder || 'Phone number'}
                                                        disabled={isViewMode || field.disabled}
                                                        maxLength={field.maxLength}
                                                    />
                                                </div>
                                            )
                                        }

                                        // 🔹 DATE / DATETIME
                                        if (field.type === 'date' || field.type === 'datetime') {
                                            const Component = field.type === 'date' ? DatePicker : DateTimepicker
                                            return (
                                                <Component
                                                    {...controllerField}
                                                    placeholder={field.placeholder}
                                                    disabled={isViewMode || field.disabled}
                                                    inputFormat={field.type === 'datetime' ? 'DD-MM-YYYY HH:mm' : 'DD-MM-YYYY'}
                                                    invalid={Boolean(errors[field.name])}
                                                />
                                            )
                                        }

                                        // 🔹 FILE PASTE UPLOAD (NEW)
                                        if (field.type === 'file-paste') {
                                            return (
                                                <FilePasteUpload
                                                    value={
                                                        controllerField.value ||
                                                        []
                                                    }
                                                    onChange={
                                                        controllerField.onChange
                                                    }
                                                    accept={field.accept}
                                                    multiple
                                                    disabled={isViewMode}
                                                />
                                            )
                                        }

                                        // 🔹 PASSWORD
                                        if (field.type === 'password') {
                                            return (
                                                <PasswordInput
                                                    {...controllerField}
                                                    placeholder={field.placeholder}
                                                    disabled={isViewMode || field.disabled}
                                                    invalid={Boolean(errors[field.name])}
                                                />
                                            )
                                        }

                                        // 🔹 INPUT / TEXTAREA
                                        return (
                                            <Input
                                                {...controllerField}
                                                textArea={
                                                    field.type === 'textarea'
                                                }
                                                rows={field.rows}
                                                type={
                                                    field.type !== 'textarea'
                                                        ? field.type
                                                        : undefined
                                                }
                                                placeholder={field.placeholder}
                                                disabled={
                                                    isViewMode || field.disabled
                                                }
                                                invalid={Boolean(errors[field.name])}
                                                maxLength={field.maxLength}
                                            />
                                        )
                                    }}
                                />
                            </FormItem>
                        </div>
                    )
                })}
            </div>

            {!isViewMode && (
                <div className="flex justify-end gap-2 mt-6">
                    <Button
                        variant="default"
                        type="button"
                        onClick={() => onCancel ? onCancel() : navigate(-1)}
                        disabled={loading}
                    >
                        Cancel
                    </Button>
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
