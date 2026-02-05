import { useState, useEffect, useRef } from 'react'
import { apiGetStickyNotes, apiCreateStickyNote, apiUpdateStickyNote, apiDeleteStickyNote } from '@/services/StickyNoteService'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Dialog from '@/components/ui/Dialog'
import { HiPlus, HiX, HiPencil, HiTrash, HiChevronUp, HiChevronDown, HiDocumentText } from 'react-icons/hi'
import { PiCaretCircleUpLight } from "react-icons/pi"
import { motion, AnimatePresence } from 'framer-motion'

import toast from '@/components/ui/toast'
import Notification from '@/components/ui/Notification'
import ScrollBar from '@/components/ui/ScrollBar'
import useRootClose from '@/components/ui/hooks/useRootClose'

type StickyNote = {
    id: string
    content: string
    color: string
    updatedAt: string
}

const colors = ['#dbeafe', '#f1f5f9', '#dcfce7', '#f3e8ff', '#ffedd5', '#fce7f3']

const StickyNotes = () => {
    const [notes, setNotes] = useState<StickyNote[]>([])
    const [isOpen, setIsOpen] = useState(false)
    const [isAddModalOpen, setIsAddModalOpen] = useState(false)
    const [noteContent, setNoteContent] = useState('')
    const [selectedColor, setSelectedColor] = useState(colors[0])
    const [editingNote, setEditingNote] = useState<StickyNote | null>(null)
    const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)
    const [noteToDelete, setNoteToDelete] = useState<string | null>(null)

    const triggerRef = useRef<HTMLButtonElement>(null)
    const overlayRef = useRef<HTMLDivElement>(null)

    useRootClose(() => setIsOpen(false), {
        triggerTarget: triggerRef,
        overlayTarget: overlayRef,
        disabled: !isOpen
    })

    const fetchNotes = async () => {
        try {
            const resp = await apiGetStickyNotes<any>()
            if (resp && Array.isArray(resp.data)) {
                setNotes(resp.data)
            } else if (Array.isArray(resp)) {
                setNotes(resp)
            }
        } catch (error) {
            console.error(error)
        }
    }

    useEffect(() => {
        if (isOpen) {
            fetchNotes()
        }
    }, [isOpen])

    const handleAddOrUpdate = async () => {
        if (!noteContent.trim()) return

        try {
            if (editingNote) {
                await apiUpdateStickyNote(editingNote.id, { content: noteContent, color: selectedColor })
                toast.push(<Notification title="Sticky Note updated" type="success" />)
            } else {
                await apiCreateStickyNote({ content: noteContent, color: selectedColor })
                toast.push(<Notification title="Sticky Note created" type="success" />)
            }
            setNoteContent('')
            setIsAddModalOpen(false)
            setEditingNote(null)
            fetchNotes()
        } catch (error) {
            toast.push(<Notification title="Failed to save note" type="danger" />)
        }
    }

    const handleDeleteClick = (id: string, e: React.MouseEvent) => {
        e.stopPropagation()
        setNoteToDelete(id)
        setIsDeleteConfirmOpen(true)
    }

    const confirmDelete = async () => {
        if (!noteToDelete) return
        try {
            await apiDeleteStickyNote(noteToDelete)
            toast.push(<Notification title="Sticky Note Deleted" type="success" />)
            setIsDeleteConfirmOpen(false)
            setNoteToDelete(null)
            fetchNotes()
        } catch (error) {
            toast.push(<Notification title="Failed to Delete Note" type="danger" />)
        }
    }

    const handleEdit = (note: StickyNote, e: React.MouseEvent) => {
        e.stopPropagation()
        setEditingNote(note)
        setNoteContent(note.content)
        setSelectedColor(note.color)
        setIsOpen(false)
        setIsAddModalOpen(true)
    }

    return (
        <div className="fixed bottom-6 right-6 z-[999] flex flex-col items-end">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        ref={overlayRef}
                        initial={{ opacity: 0, y: 20, scale: 0.9, transformOrigin: 'bottom right' }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        className="mb-4 w-[300px] sm:w-[360px] bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.2)] border border-white/20 dark:border-gray-700/50 overflow-hidden"
                    >
                        <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-primary/10 rounded-xl">
                                    <HiDocumentText className="text-primary text-xl" />
                                </div>
                                <div>
                                    <h6 className="text-sm font-bold text-gray-900 dark:text-white leading-none">Sticky Notes</h6>
                                    <span className="text-[10px] text-gray-500 tracking-widest font-black">{notes.length} Active Notes</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => {
                                        setEditingNote(null)
                                        setNoteContent('')
                                        setIsOpen(false)
                                        setIsAddModalOpen(true)
                                    }}
                                    className="p-2 bg-gray-100 dark:bg-gray-800 hover:bg-primary hover:text-white dark:hover:bg-primary transition-all rounded-xl text-gray-600 dark:text-gray-400"
                                >
                                    <HiPlus className="text-lg" />
                                </button>
                                <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all rounded-xl text-gray-400">
                                    <HiX />
                                </button>
                            </div>
                        </div>
                        <ScrollBar className="max-h-[500px]">
                            <div className="p-4 space-y-4">
                                {notes.length === 0 ? (
                                    <div className="text-center py-12">
                                        <div className="w-16 h-16 bg-gray-50 dark:bg-gray-800/50 rounded-full flex items-center justify-center mx-auto mb-4 opacity-50">
                                            {/* <HiDocumentText className="text-3xl text-gray-300" /> */}
                                        </div>
                                        <p className="text-gray-400 dark:text-gray-500 text-xs font-semibold">No notes found</p>
                                    </div>
                                ) : (
                                    notes.map((note) => (
                                        <motion.div
                                            key={note.id}
                                            layout
                                            className="relative rounded-2xl p-5 shadow-lg group overflow-hidden border border-black/5"
                                            style={{ backgroundColor: note.color, boxShadow: `0 10px 30px -5px ${note.color}99` }}
                                        >
                                            <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-all flex gap-1 transform translate-y-[-10px] group-hover:translate-y-0">
                                                <button onClick={(e) => handleEdit(note, e)} className="p-1.5 bg-black/5 hover:bg-black/10 rounded-lg backdrop-blur-md transition-all">
                                                    <HiPencil className="text-xs text-gray-600" />
                                                </button>
                                                <button onClick={(e) => handleDeleteClick(note.id, e)} className="p-1.5 bg-black/5 hover:bg-red-500 hover:text-white rounded-lg backdrop-blur-md transition-all text-gray-600">
                                                    <HiTrash className="text-xs" />
                                                </button>
                                            </div>
                                            <p className="text-sm font-bold text-gray-900 leading-relaxed mb-4 font-['Inter'] break-words line-clamp-3">{note.content}</p>
                                            <div className="flex items-center justify-between">
                                                <span className="text-[11px] font-bold text-gray-500 tracking-wider font-['Inter']">{new Date(note.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                                                <div className="h-1.5 w-1.5 rounded-full bg-gray-400 ring-4 ring-black/5" />
                                            </div>
                                        </motion.div>
                                    ))
                                )}
                            </div>
                        </ScrollBar>
                    </motion.div>
                )}
            </AnimatePresence>

            {!isAddModalOpen && (
                <button
                    ref={triggerRef}
                    onClick={() => setIsOpen(!isOpen)}
                    className={`group relative flex items-center justify-center transition-all duration-500 transform ${isOpen
                        ? 'rotate-90 scale-90 text-gray-500 dark:text-gray-400'
                        : 'text-primary hover:scale-110 hover:-translate-y-1'
                        }`}
                >
                    {isOpen ? (
                        <HiX className="text-2xl" />
                    ) : (
                        <PiCaretCircleUpLight className="text-4xl transition-transform group-hover:scale-110" />
                    )}
                </button>
            )}

            <Dialog
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onRequestClose={() => setIsAddModalOpen(false)}
                className="z-[1100]"
            >
                <div className="p-4">
                    <h5 className="mb-4 text-gray-900 dark:text-white">{editingNote ? 'Edit Sticky Note' : 'Add New Sticky Note'}</h5>
                    <div className="mb-4">
                        <label className="text-sm font-semibold mb-1 block text-gray-700 dark:text-gray-300">Sticky Note:</label>
                        <Input
                            textArea
                            value={noteContent}
                            onChange={(e) => setNoteContent(e.target.value)}
                            placeholder="Write your note here..."
                            className="min-h-[100px]"
                        />
                    </div>
                    <div className="mb-6">
                        <label className="text-sm font-semibold mb-2 block text-gray-700 dark:text-gray-300">Colors</label>
                        <div className="flex gap-2">
                            {colors.map((color) => (
                                <button
                                    key={color}
                                    onClick={() => setSelectedColor(color)}
                                    className={`w-8 h-8 rounded-lg transition-transform ${selectedColor === color ? 'scale-125 border-2 border-white ring-2 ring-primary shadow-lg' : 'hover:scale-110'
                                        }`}
                                    style={{ backgroundColor: color }}
                                />
                            ))}
                        </div>
                        <p className="text-[10px] mt-2 text-gray-500">
                            If you will not choose any color blue will be default.
                        </p>
                    </div>
                    <div className="flex justify-end gap-2">
                        <Button onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
                        <Button variant="solid" onClick={handleAddOrUpdate}>
                            Save
                        </Button>
                    </div>
                </div>
            </Dialog>

            <Dialog
                isOpen={isDeleteConfirmOpen}
                onClose={() => setIsDeleteConfirmOpen(false)}
                onRequestClose={() => setIsDeleteConfirmOpen(false)}
            >
                <div className="p-4">
                    <h5 className="mb-4">Delete Sticky Note</h5>
                    <p>Are you sure you want to delete this sticky note? This action cannot be undone.</p>
                    <div className="flex justify-end gap-2 mt-6">
                        <Button onClick={() => setIsDeleteConfirmOpen(false)}>Cancel</Button>
                        <Button variant="solid" color="red-600" onClick={confirmDelete}>
                            Delete
                        </Button>
                    </div>
                </div>
            </Dialog>
        </div>
    )
}

export default StickyNotes
