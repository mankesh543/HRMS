import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Loading from '@/components/shared/Loading'

const ShareTarget = () => {
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()

    useEffect(() => {
        const title = searchParams.get('title')
        const text = searchParams.get('text')
        const url = searchParams.get('url')

        console.log('Shared content received:', { title, text, url })

        // You can save this to a store or redirect to a "Create Task/Post" page
        // For now, we'll just redirect to the dashboard
        setTimeout(() => {
            navigate('/dashboards/ecommerce')
        }, 1000)
    }, [searchParams, navigate])

    return (
        <div className="h-full flex flex-col items-center justify-center">
            <Loading loading={true} />
            <h3 className="mt-4">Processing shared content...</h3>
        </div>
    )
}

export default ShareTarget
