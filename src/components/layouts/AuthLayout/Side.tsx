import { cloneElement } from 'react'
import type { ReactNode } from 'react'
import type { CommonProps } from '@/@types/common'

interface SideProps extends CommonProps {
    content?: ReactNode
}

const Side = ({ children, content, ...rest }: SideProps) => {
    return (
        <div className="flex h-screen p-6 bg-white dark:bg-gray-800 gap-4 overflow-hidden">
            <div className=" flex flex-col justify-center items-center flex-1">
                <div className="w-full max-w-[450px] px-4 md:px-8">
                    <div className="mb-8">{content}</div>
                    {children
                        ? cloneElement(children as React.ReactElement, {
                            ...rest,
                        })
                        : null}
                </div>
            </div>
            <div className="bg-no-repeat bg-cover py-6 px-10 flex-col justify-center items-center hidden lg:flex bg-primary rounded-3xl flex-1 max-w-[520px] 2xl:max-w-[720px] h-full">
                <div className="flex flex-col items-center gap-6 2xl:gap-12 overflow-hidden">
                    <img
                        className="max-w-[300px] 2xl:max-w-[500px] h-auto object-contain"
                        src="/img/others/auth-split-img.png"
                    />
                    <div className="text-center max-w-[320px] 2xl:max-w-[450px]">
                        <h1 className='text-white text-2xl 2xl:text-4xl font-cursive font-bold'>
                            The Smartest Workspace for Investation Team
                        </h1>
                        <p className="text-white mx-auto mt-4 2xl:mt-8 font-medium text-sm 2xl:text-lg tracking-wide leading-relaxed font-outfit">
                            Investation Team's intuitive dashboard brings all your projects, tasks,
                            and analytics under one powerful roof. Elevate your productivity today.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Side
