import { useState, useEffect } from 'react'
import { apiGetStickyNotes, apiCreateStickyNote, apiUpdateStickyNote, apiDeleteStickyNote } from '@/services/StickyNoteService'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Dialog from '@/components/ui/Dialog'
import { HiPlus, HiX, HiPencil, HiTrash, HiChevronUp, HiChevronDown } from 'react-icons/hi'
import { motion, AnimatePresence } from 'framer-motion'
import toast from '@/components/ui/toast'
import Notification from '@/components/ui/Notification'
import ScrollBar from '@/components/ui/ScrollBar'

type StickyNote = {
    id: string
    content: string
    color: string
    updatedAt: string
}

const colors = ['#2a85ff', '#0069f6', '#4996ff', '#10b981', '#f59e0b', '#ff6a55']

const StickyNotes = () => {
    const [notes, setNotes] = useState<StickyNote[]>([])
    const [isOpen, setIsOpen] = useState(false)
    const [isAddModalOpen, setIsAddModalOpen] = useState(false)
    const [noteContent, setNoteContent] = useState('')
    const [selectedColor, setSelectedColor] = useState(colors[0])
    const [editingNote, setEditingNote] = useState<StickyNote | null>(null)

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

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation()
        try {
            await apiDeleteStickyNote(id)
            toast.push(<Notification title="Sticky Note deleted" type="success" />)
            fetchNotes()
        } catch (error) {
            toast.push(<Notification title="Failed to delete note" type="danger" />)
        }
    }

    const handleEdit = (note: StickyNote, e: React.MouseEvent) => {
        e.stopPropagation()
        setEditingNote(note)
        setNoteContent(note.content)
        setSelectedColor(note.color)
        setIsAddModalOpen(true)
    }

    return (
        <div className="fixed bottom-4 right-4 z-[1000] flex flex-col items-end max-w-[calc(100vw-2rem)]">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        className="mb-4 w-[280px] sm:w-80 bg-white dark:bg-gray-900/95 backdrop-blur-md rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden"
                    >
                        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between bg-gray-50/50 dark:bg-gray-800/50">
                            <div className="flex items-center gap-2">
                                <span className="text-gray-900 dark:text-white font-bold">Sticky Notes</span>
                                <span className="bg-primary text-white text-xs px-2 py-0.5 rounded-full font-bold">
                                    {notes.length}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => {
                                        setEditingNote(null)
                                        setNoteContent('')
                                        setIsAddModalOpen(true)
                                    }}
                                    className="flex items-center gap-1 text-xs bg-primary/10 text-primary hover:bg-primary/20 dark:bg-primary/20 dark:text-primary-mild dark:hover:bg-primary/30 px-2 py-1 rounded-lg border border-primary/20 transition-all font-semibold"
                                >
                                    <HiPlus className="text-sm" /> Add Note
                                </button>
                                <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors">
                                    <HiChevronDown className="text-xl" />
                                </button>
                            </div>
                        </div>
                        <ScrollBar className="max-h-[550px]">
                            <div className="p-3 space-y-3">
                                {notes.length === 0 ? (
                                    <div className="text-center py-8 text-gray-400 dark:text-gray-500 text-sm italic">
                                        No notes yet. Click "Add Note" to start.
                                    </div>
                                ) : (
                                    notes.map((note) => (
                                        <motion.div
                                            key={note.id}
                                            layout
                                            className="relative rounded-xl p-4 text-white shadow-lg overflow-hidden group"
                                            style={{ backgroundColor: note.color }}
                                        >
                                            <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2 bg-black/20 rounded-bl-xl backdrop-blur-sm">
                                                <button onClick={(e) => handleEdit(note, e)} className="hover:text-blue-200 transition-colors">
                                                    <HiPencil />
                                                </button>
                                                <button onClick={(e) => handleDelete(note.id, e)} className="hover:text-red-200 transition-colors">
                                                    <HiTrash />
                                                </button>
                                            </div>
                                            <p className="text-sm line-clamp-4 pr-12 font-medium">{note.content}</p>
                                            <div className="mt-4 pt-2 border-t border-white/20 flex items-center justify-between text-[10px] opacity-80">
                                                <span>Updated: {new Date(note.updatedAt).toLocaleTimeString()}</span>
                                                <div className="flex gap-1.5 overflow-hidden">
                                                    <div className="flex gap-2">
                                                        <span className="cursor-pointer hover:underline flex items-center gap-0.5" onClick={(e) => handleEdit(note, e)}><HiPencil className="text-xs" /> Edit</span>
                                                        <span className="cursor-pointer hover:underline flex items-center gap-0.5 text-white/90" onClick={(e) => handleDelete(note.id, e)}><HiTrash className="text-xs" /> Delete</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))
                                )}
                            </div>
                        </ScrollBar>
                    </motion.div>
                )}
            </AnimatePresence>

            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full shadow-2xl transition-all duration-300 transform border border-white/10 ${isOpen ? 'bg-white dark:bg-gray-800 text-primary dark:text-white border-primary/20' : 'bg-primary text-white hover:scale-105 hover:bg-primary-deep'
                    }`}
            >
                {isOpen ? (
                    <HiChevronDown className="text-xl" />
                ) : (
                    <>
                        <span className="font-bold text-sm hidden sm:block">Sticky Notes</span>
                        <div className="bg-white/20 px-2 py-0.5 rounded-full text-[10px] font-bold">
                            {notes.length}
                        </div>
                        <HiChevronUp className="text-xl" />
                    </>
                )}
            </button>

            <Dialog
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onRequestClose={() => setIsAddModalOpen(false)}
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
        </div>
    )
}

export default StickyNotes
