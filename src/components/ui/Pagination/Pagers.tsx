import classNames from 'classnames'

type PagersProps = {
    pageCount: number
    currentPage: number
    pagerClass: {
        default: string
        inactive: string
        active: string
        disabled: string
    }
    onChange: (page: number) => void
}

const Pagers = ({
    pageCount,
    currentPage,
    pagerClass,
}: PagersProps) => {
    return (
        <ul className="flex items-center whitespace-nowrap mx-3">
            <li
                className={classNames(
                    pagerClass.default,
                    'cursor-default select-none flex items-center gap-1',
                )}
            >
                <span className="font-semibold flex gap-0.5">
                    <span>Page</span>
                    <span>{currentPage}</span>
                    
                </span>
                <span className="text-gray-500 dark:text-gray-300">
                    of {pageCount}
                </span>
            </li>
        </ul>
    )
}

export default Pagers
