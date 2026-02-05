import { create } from 'zustand'
import { apiGetUploadStatus } from '@/services/UploadService'
import { toast, Notification } from '@/components/ui'
import { useReusableTableStore } from '../components/shared/ReusableTable/store/ReusableTableStore'
import React from 'react'

interface BackgroundJob {
    jobId: string
    title: string
    status: 'pending' | 'processing' | 'completed' | 'failed'
}

interface BackgroundJobState {
    activeJobs: Record<string, BackgroundJob>
    addJob: (jobId: string, title: string) => void
    removeJob: (jobId: string) => void
}

export const useBackgroundJobStore = create<BackgroundJobState>((set, get) => ({
    activeJobs: {},
    addJob: (jobId, title) => {
        const jobs = { ...get().activeJobs }
        jobs[jobId] = { jobId, title, status: 'pending' }
        set({ activeJobs: jobs })

        // Start polling globally
        const poll = async () => {
            try {
                const response = await apiGetUploadStatus(jobId)
                const status = (response as any)?.data || response

                if (status.status === 'completed') {
                    const currentJobs = { ...get().activeJobs }
                    delete currentJobs[jobId]
                    set({ activeJobs: currentJobs })

                    toast.push(
                        <Notification title="Upload Successful" type="success">
                            {title} has been processed successfully. {status.success} records imported, {status.failed} failed.
                        </Notification>,
                        { placement: 'middle-center' }
                    )

                    // Trigger global refresh
                    useReusableTableStore.getState().triggerRefresh()
                    return
                }

                if (status.status === 'failed') {
                    const currentJobs = { ...get().activeJobs }
                    delete currentJobs[jobId]
                    set({ activeJobs: currentJobs })

                    toast.push(
                        <Notification title="Upload Failed" type="danger">
                            {title} processing failed: {status.message || 'Unknown error'}
                        </Notification>,
                        { placement: 'middle-center' }
                    )
                    return
                }

                // Continue polling if still processing
                setTimeout(poll, 3000)
            } catch (error) {
                console.error('Job polling error:', error)
                // Retry after a longer delay
                setTimeout(poll, 10000)
            }
        }

        poll()
    },
    removeJob: (jobId) => {
        const jobs = { ...get().activeJobs }
        delete jobs[jobId]
        set({ activeJobs: jobs })
    },
}))
