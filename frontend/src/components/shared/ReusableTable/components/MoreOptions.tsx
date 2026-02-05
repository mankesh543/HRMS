import Dropdown from '@/components/ui/Dropdown'
import Button from '@/components/ui/Button'
import { GoMultiSelect } from 'react-icons/go'
import PermissionCheck from '@/components/shared/PermissionCheck'
import { ReactNode } from 'react'
import { TaskViewMode } from '@/services/TaskService'

interface MoreOptionsProps {
    isTaskTable: boolean
    setFilterData: (data: any) => void
    setViewTitle: (title: string) => void
    setSelectAllCustomer: (data: any[]) => void
    handleDeleteClick: () => void
    permissionModule?: string
    isMobile?: boolean
}

const MoreOptions = ({
    isTaskTable,
    setFilterData,
    setViewTitle,
    setSelectAllCustomer,
    handleDeleteClick,
    permissionModule,
    isMobile
}: MoreOptionsProps) => {
    return (
        <Dropdown
            trigger="click"
            renderTitle={
                <Button
                    variant="default"
                    icon={<GoMultiSelect className="text-xl" />}
                    className="font-semibold"
                    block={isMobile}
                >
                    More Options &#9660;
                </Button>
            }
        >
            {isTaskTable ? (
                <>
                    <Dropdown.Item onClick={() => {
                        setFilterData({ viewMode: TaskViewMode.ALL })
                        setViewTitle('All Tasks')
                    }}>
                        Show All Tasks
                    </Dropdown.Item>
                    <Dropdown.Item onClick={() => {
                        setFilterData({ viewMode: TaskViewMode.MY_PENDING })
                        setViewTitle('My Pending Tasks')
                    }}>
                        My Pending Tasks
                    </Dropdown.Item>
                    <Dropdown.Item onClick={() => {
                        setFilterData({ viewMode: TaskViewMode.TEAM_PENDING })
                        setViewTitle('Team Pending Tasks')
                    }}>
                        Team Pending Tasks
                    </Dropdown.Item>
                    <Dropdown.Item onClick={() => {
                        setFilterData({ viewMode: TaskViewMode.REVIEW_PENDING_BY_ME })
                        setViewTitle('Review Pending by Me')
                    }}>
                        Review Pending by Me
                    </Dropdown.Item>
                    <Dropdown.Item onClick={() => {
                        setFilterData({ viewMode: TaskViewMode.REVIEW_PENDING_BY_TEAM })
                        setViewTitle('Review Pending by Team')
                    }}>
                        Review Pending by Team
                    </Dropdown.Item>
                    <Dropdown.Item onClick={() => {
                        setFilterData({ viewMode: TaskViewMode.MY_COMPLETED })
                        setViewTitle('My Completed Tasks')
                    }}>
                        My Completed Tasks
                    </Dropdown.Item>
                    <Dropdown.Item onClick={() => {
                        setFilterData({ viewMode: TaskViewMode.TEAM_COMPLETED })
                        setViewTitle('Team Completed Tasks')
                    }}>
                        Team Completed Tasks
                    </Dropdown.Item>
                </>
            ) : (
                <>
                    <Dropdown.Item onClick={() => { }}>
                        Select All
                    </Dropdown.Item>
                    <Dropdown.Item onClick={() => {
                        setSelectAllCustomer([])
                    }}>
                        Clear Selection
                    </Dropdown.Item>
                    <Dropdown.Item onClick={() => { }}>
                        Mark as Active
                    </Dropdown.Item>
                    <Dropdown.Item onClick={() => { }}>
                        Mark as Inactive
                    </Dropdown.Item>
                    <Dropdown.Item onClick={() => { }}>
                        Assign to Group
                    </Dropdown.Item>
                    <Dropdown.Item onClick={() => { }}>
                        Export Selected
                    </Dropdown.Item>
                    <Dropdown.Item onClick={() => { }}>
                        Share
                    </Dropdown.Item>
                    <PermissionCheck module={permissionModule || ''} action="delete">
                        <Dropdown.Item onClick={handleDeleteClick}>
                            Delete Selected
                        </Dropdown.Item>
                    </PermissionCheck>
                </>
            )}
        </Dropdown>
    )
}

export default MoreOptions
