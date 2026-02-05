// import classNames from 'classnames'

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
    // pagerClass,
}: PagersProps) => {
    return (
        <div className="flex items-center gap-2">
            Page {pageCount === 0 ? 0 : currentPage} of {pageCount}
        </div>
    )
}

export default Pagers
