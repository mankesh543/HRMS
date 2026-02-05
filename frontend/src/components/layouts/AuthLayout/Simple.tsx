import { cloneElement } from 'react'
import Container from '@/components/shared/Container'
import type { ReactNode, ReactElement } from 'react'
import type { CommonProps } from '@/@types/common'

interface SimpleProps extends CommonProps {
    content?: ReactNode
}

const Simple = ({ children, content, ...rest }: SimpleProps) => {
    return (
        <div className="h-full bg-white dark:bg-gray-800">
            <Container className="flex flex-col flex-auto items-center justify-center min-w-0 h-full">
                <div className="w-full max-w-[400px] px-4">
                    <div>
                        {content}
                        {children
                            ? cloneElement(children as ReactElement, {
                                ...rest,
                            })
                            : null}
                    </div>
                </div>
            </Container>
        </div>
    )
}

export default Simple
