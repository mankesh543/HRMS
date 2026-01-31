import { useMemo } from 'react'
import Dropdown from '@/components/ui/Dropdown'
import Switcher from '@/components/ui/Switcher'
import {
    UPDATE_TASK,
    ASSIGN_TASK,
    ADD_TAGS_TO_TASK,
    ADD_FILES_TO_TASK,
    CREATE_TASK,
} from '@/components/view/Activity/constants'
import { TbFilter, TbCheck } from 'react-icons/tb'

type LogActionProps = {
    selectedType: string[]
    onFilterChange: (item: string) => void
    onCheckboxChange: (checked: boolean) => void
    showMentionedOnly: boolean
}

const filterItems = [
    { label: 'Task status', value: UPDATE_TASK },
    { label: 'Assign task', value: ASSIGN_TASK },
    { label: 'New task', value: CREATE_TASK },
    { label: 'Add tags', value: ADD_TAGS_TO_TASK },
    { label: 'Add files', value: ADD_FILES_TO_TASK },
]

const LogAction = ({
    showMentionedOnly,
    selectedType = [],
    onFilterChange,
    onCheckboxChange,
}: LogActionProps) => {
    const allUnchecked = useMemo(() => {
        return !selectedType.some((type) =>
            filterItems.map((item) => item.value).includes(type),
        )
    }, [selectedType])

    return (
        <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
                <span className="font-semibold">
                    {showMentionedOnly
                        ? 'Show all activity'
                        : 'Show mentioned only'}
                </span>
                <Switcher
                    checked={showMentionedOnly}
                    onChange={onCheckboxChange}
                />
            </div>
            <Dropdown
                placement="bottom-end"
                renderTitle={
                    <button
                        className="close-button p-2.5! button-press-feedback"
                        type="button"
                    >
                        <TbFilter />
                    </button>
                }
            >
                {filterItems.map((item) => (
                    <Dropdown.Item
                        key={item.value}
                        eventKey={item.value}
                        onClick={() => onFilterChange(item.value)}
                    >
                        {!allUnchecked && (
                            <div className="flex justify-center w-[20px]">
                                {selectedType.includes(item.value) && (
                                    <TbCheck className="text-primary text-lg" />
                                )}
                            </div>
                        )}
                        <span>{item.label}</span>
                    </Dropdown.Item>
                ))}
            </Dropdown>
        </div>
    )
}

export default LogAction
