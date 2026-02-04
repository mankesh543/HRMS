import { HiArrowNarrowUp, HiArrowNarrowDown } from 'react-icons/hi'
import classNames from '../utils/classNames'

export type SorterProps = {
    className?: string
    sort?: boolean | 'asc' | 'desc'
}

const Sorter = ({ sort, className }: SorterProps) => {
    return (
        <div className={classNames('flex items-center', className)}>
            <div className="flex items-center -space-x-2.5">
                <HiArrowNarrowUp
                    className={classNames(
                        'text-[18px] transition-colors duration-200',
                        sort === 'asc' || !sort
                            ? 'text-primary'
                            : 'text-gray-300 dark:text-gray-600'
                    )}
                />
                <HiArrowNarrowDown
                    className={classNames(
                        'text-[18px] transition-colors duration-200',
                        sort === 'desc' || !sort
                            ? 'text-primary'
                            : 'text-gray-300 dark:text-gray-600'
                    )}
                />
            </div>
        </div>
    )
}

export default Sorter
