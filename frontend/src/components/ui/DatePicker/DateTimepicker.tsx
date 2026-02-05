import { useEffect, useRef, useState } from 'react'
import dayjs from 'dayjs'
import useControllableState from '../hooks/useControllableState'
import useMergedRef from '../hooks/useMergeRef'
import capitalize from '../utils/capitalize'
import Calendar from './Calendar'
import BasePicker from './BasePicker'
import ScrollBar from '../ScrollBar'
import { useConfig } from '../ConfigProvider'
import { HiX } from 'react-icons/hi'
import type { CommonProps } from '../@types/common'
import type { CalendarSharedProps } from './CalendarBase'
import type { BasePickerSharedProps } from './BasePicker'
import type { FocusEvent, ChangeEvent, Ref } from 'react'
import classNames from 'classnames'

export interface DateTimepickerProps
    extends CommonProps,
    Omit<
        CalendarSharedProps,
        | 'onMonthChange'
        | 'onChange'
        | 'isDateInRange'
        | 'isDateFirstInRange'
        | 'isDateLastInRange'
        | 'month'
    >,
    BasePickerSharedProps {
    closePickerOnChange?: boolean
    defaultOpen?: boolean
    defaultValue?: Date | null
    value?: Date | null
    inputFormat?: string
    openPickerOnClear?: boolean
    onChange?: (value: Date | null) => void
    ref?: Ref<HTMLInputElement>
}

const DEFAULT_INPUT_FORMAT = 'DD-MM-YYYY HH:mm'

const HOURS = Array.from({ length: 24 }, (_, i) => i)
const MINUTES = Array.from({ length: 60 }, (_, i) => i)

const TimeColumn = ({
    options,
    value,
    onChange
}: {
    options: number[],
    value: number,
    onChange: (val: number) => void
}) => {
    const scrollRef = useRef<any>(null)

    useEffect(() => {
        if (scrollRef.current) {
            const element = scrollRef.current.getScrollElement()
            const activeItem = element.querySelector(`[data-value="${value}"]`)
            if (activeItem) {
                element.scrollTop = activeItem.offsetTop - (element.clientHeight / 2) + (activeItem.clientHeight / 2)
            }
        }
    }, [value])

    return (
        <div className="w-[60px] border-l border-gray-100 dark:border-gray-700">
            <ScrollBar
                ref={scrollRef}
                style={{ height: '310px' }}
                className="pb-2"
            >
                <div className="flex flex-col gap-1 p-1 pt-8">
                    {options.map((opt) => (
                        <button
                            key={opt}
                            data-value={opt}
                            type="button"
                            className={classNames(
                                'h-10 w-full flex items-center justify-center rounded-md text-sm transition-colors',
                                value === opt
                                    ? 'bg-primary text-white font-bold shadow-sm'
                                    : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300'
                            )}
                            onClick={() => onChange(opt)}
                        >
                            {opt.toString().padStart(2, '0')}
                        </button>
                    ))}
                </div>
            </ScrollBar>
        </div>
    )
}

const DateTimepicker = (props: DateTimepickerProps) => {
    const {
        className,
        clearable = true,
        closePickerOnChange = false,
        dateViewCount,
        dayClassName,
        dayStyle,
        defaultMonth,
        defaultOpen = false,
        defaultValue,
        defaultView,
        disabled = false,
        disableDate,
        enableHeaderLabel,
        disableOutOfMonth,
        firstDayOfWeek = 'monday',
        hideOutOfMonthDates,
        hideWeekdays,
        inputFormat,
        inputPrefix,
        inputSuffix,
        inputtable,
        labelFormat = {
            month: 'MMM',
            year: 'YYYY',
        },
        locale,
        lockView,
        maxDate,
        minDate,
        name = 'dateTime',
        onBlur,
        onChange,
        onFocus,
        onDropdownClose,
        onDropdownOpen,
        openPickerOnClear,
        ref = null,
        renderDay,
        size,
        value,
        weekendDays,
        yearLabelFormat,
        ...rest
    } = props

    const { locale: themeLocale } = useConfig()
    const finalLocale = locale || themeLocale
    const dateFormat = inputFormat || DEFAULT_INPUT_FORMAT

    const [dropdownOpened, setDropdownOpened] = useState(defaultOpen)
    const inputRef = useRef<HTMLInputElement>(null)

    const [_value, setValue] = useControllableState({
        prop: value,
        defaultProp: defaultValue,
        onChange,
    })

    const [calendarMonth, setCalendarMonth] = useState(
        _value || defaultMonth || new Date(),
    )

    const [focused, setFocused] = useState(false)
    const [inputState, setInputState] = useState(
        _value instanceof Date
            ? capitalize(dayjs(_value).locale(finalLocale).format(dateFormat))
            : '',
    )

    const closeDropdown = () => {
        setDropdownOpened(false)
        onDropdownClose?.()
    }

    const openDropdown = () => {
        setDropdownOpened(true)
        onDropdownOpen?.()
    }

    useEffect(() => {
        if (value === null && !focused) {
            setInputState('')
        }
        if (value instanceof Date && !focused) {
            setInputState(dayjs(value).locale(finalLocale).format(dateFormat))
        }
    }, [value, focused, finalLocale, dateFormat])

    const handleValueChange = (date: Date) => {
        const newDate = new Date(date)
        if (_value) {
            newDate.setHours(_value.getHours())
            newDate.setMinutes(_value.getMinutes())
            newDate.setSeconds(0)
        } else {
            const now = new Date()
            newDate.setHours(now.getHours())
            newDate.setMinutes(now.getMinutes())
            newDate.setSeconds(0)
        }
        setValue(newDate)
        setInputState(dayjs(newDate).locale(finalLocale).format(dateFormat))
    }

    const handleTimeChange = (type: 'hours' | 'minutes', val: number) => {
        const current = _value ? new Date(_value) : new Date()
        if (type === 'hours') current.setHours(val)
        if (type === 'minutes') current.setMinutes(val)
        current.setSeconds(0)

        setValue(current)
        setInputState(dayjs(current).locale(finalLocale).format(dateFormat))
    }

    const handleClear = (e: React.MouseEvent) => {
        e.stopPropagation()
        setValue(null)
        setInputState('')
        onChange?.(null)
    }

    const handleToday = (e: React.MouseEvent) => {
        e.stopPropagation()
        const now = new Date()
        setValue(now)
        setCalendarMonth(now)
        setInputState(dayjs(now).locale(finalLocale).format(dateFormat))
    }

    const handleInputBlur = (event: FocusEvent<HTMLInputElement, Element>) => {
        onBlur?.(event)
        setFocused(false)
    }

    const handleInputFocus = (event: FocusEvent<HTMLInputElement, Element>) => {
        onFocus?.(event)
        setFocused(true)
    }

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        openDropdown()
        const date = dayjs(event.target.value, dateFormat, finalLocale).toDate()
        if (dayjs(date).isValid()) {
            setValue(date)
            setInputState(event.target.value)
            setCalendarMonth(date)
        } else {
            setInputState(event.target.value)
        }
    }

    return (
        <BasePicker
            ref={useMergedRef(ref, inputRef)}
            dropdownOpened={dropdownOpened}
            setDropdownOpened={setDropdownOpened}
            className={className}
            name={name}
            inputLabel={inputState}
            clearable={clearable && !!_value && !disabled}
            disabled={disabled}
            size={size}
            inputPrefix={inputPrefix}
            inputSuffix={inputSuffix}
            onChange={handleChange}
            onBlur={handleInputBlur}
            onFocus={handleInputFocus}
            onClear={() => {
                setValue(null)
                setInputState('')
                onChange?.(null)
            }}
            onDropdownClose={onDropdownClose}
            onDropdownOpen={onDropdownOpen}
            {...rest}
        >
            <div className="relative mt-4 mr-4">
                <button
                    type="button"
                    className="absolute -top-4 -right-4 p-2 rounded-full bg-white dark:bg-gray-800 shadow-xl border border-gray-200 dark:border-gray-700 z-50 text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400 transition-all hover:scale-110 active:scale-95"
                    onClick={closeDropdown}
                >
                    <HiX className="text-xl" />
                </button>

                <div className="flex bg-white dark:bg-gray-900 rounded-lg shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden relative">
                    <div className="flex flex-col">
                        <Calendar
                            locale={finalLocale}
                            month={calendarMonth}
                            value={_value instanceof Date ? _value : null}
                            labelFormat={labelFormat}
                            dayClassName={dayClassName}
                            dayStyle={dayStyle}
                            disableOutOfMonth={disableOutOfMonth}
                            minDate={minDate}
                            maxDate={maxDate}
                            disableDate={disableDate}
                            firstDayOfWeek={firstDayOfWeek}
                            preventFocus={false}
                            dateViewCount={dateViewCount}
                            enableHeaderLabel={enableHeaderLabel}
                            defaultView={defaultView}
                            hideOutOfMonthDates={hideOutOfMonthDates}
                            hideWeekdays={hideWeekdays}
                            renderDay={renderDay}
                            weekendDays={weekendDays}
                            yearLabelFormat={yearLabelFormat}
                            lockView={lockView}
                            onMonthChange={setCalendarMonth}
                            onChange={handleValueChange}
                        />
                        <div className="flex items-center justify-between px-4 pb-4 mt-[-8px]">
                            <button
                                type="button"
                                className="text-primary hover:underline text-sm font-medium"
                                onClick={handleClear}
                            >
                                Clear
                            </button>
                            <button
                                type="button"
                                className="text-primary hover:underline text-sm font-medium"
                                onClick={handleToday}
                            >
                                Today
                            </button>
                        </div>
                    </div>

                    <div className="flex border-l border-gray-100 dark:border-gray-700 bg-gray-50/30 dark:bg-gray-800/30">
                        <TimeColumn
                            options={HOURS}
                            value={_value?.getHours() || 0}
                            onChange={(v) => handleTimeChange('hours', v)}
                        />
                        <TimeColumn
                            options={MINUTES}
                            value={_value?.getMinutes() || 0}
                            onChange={(v) => handleTimeChange('minutes', v)}
                        />
                    </div>
                </div>
            </div>
        </BasePicker>
    )
}

DateTimepicker.displayName = 'DateTimepicker'

export default DateTimepicker
