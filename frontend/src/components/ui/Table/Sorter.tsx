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
                        sort === 'asc'
                            ? 'text-primary-deep'
                            : 'text-primary'
                    )}
                />
                <HiArrowNarrowDown
                    className={classNames(
                        'text-[18px] transition-colors duration-200',
                        sort === 'desc'
                            ? 'text-primary-deep'
                            : 'text-primary'
                    )}
                />
            </div>
        </div>
    )
}

export default Sorter
