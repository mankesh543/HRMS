import Button from '@/components/ui/Button'
import { HiOutlineShare } from 'react-icons/hi'
import toast from '@/components/ui/toast'
import Notification from '@/components/ui/Notification'

const ShareApp = () => {
    const handleShare = async () => {
        const shareData = {
            title: document.title || 'Mission Task Manager',
            text: 'Check out this page on Mission Task Manager',
            url: window.location.href,
        }

        try {
            if (navigator.share) {
                await navigator.share(shareData)
            } else {
                // Fallback: Copy to clipboard
                await navigator.clipboard.writeText(window.location.href)
                toast.push(
                    <Notification title="Link Copied" type="success">
                        App link copied to clipboard!
                    </Notification>,
                    { placement: 'top-center' }
                )
            }
        } catch (err) {
            console.error('Error sharing:', err)
        }
    }

    return (
        <Button
            shape="circle"
            variant="plain"
            size="sm"
            icon={<HiOutlineShare />}
            onClick={handleShare}
        />
    )
}

export default ShareApp
