import appConfig from '@/configs/app.config'

export const downloadFile = async (url: string, fileName?: string) => {
    // Ensure absolute URL
    let absoluteUrl = url.startsWith('http') ? url : `${appConfig.apiBaseUrl}${url}`

    // Force attachment for Cloudinary URLs
    let finalUrl = absoluteUrl;
    if (absoluteUrl.includes('res.cloudinary.com')) {
        finalUrl = absoluteUrl.replace('/upload/', '/upload/fl_attachment/');
    }

    try {
        const response = await fetch(finalUrl)
        const blob = await response.blob()
        const blobUrl = window.URL.createObjectURL(blob)

        const link = document.createElement('a')
        link.href = blobUrl

        // Use the provided name, or try to extract from URL, or fallback
        const finalFileName = fileName || url.split('/').pop() || 'download'
        link.download = finalFileName

        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)

        window.URL.revokeObjectURL(blobUrl)
    } catch (error) {
        console.error('Download failed:', error)
        // Fallback: Try opening in a new tab if fetch fails (e.g. CORS)
        window.open(finalUrl, '_blank')
    }
}
