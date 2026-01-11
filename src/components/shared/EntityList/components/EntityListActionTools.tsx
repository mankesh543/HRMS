import { useNavigate } from 'react-router'
import { CSVLink } from 'react-csv'
import Papa, { ParseResult, ParseError } from 'papaparse'
import { useRef, ChangeEvent } from 'react'
import { IoMdAdd } from "react-icons/io";
import Button from '@/components/ui/Button'
import Dropdown from '@/components/ui/Dropdown'
import DropdownItem from '@/components/ui/Dropdown/DropdownItem'

import {
    TbCloudDownload,
    TbCloudUpload,
    TbUserPlus,
    TbMenu2,
} from 'react-icons/tb'

import useEntityList from '../hooks/useEntityList'

const EntityListActionTools = () => {
    const navigate = useNavigate()
    const { entityList } = useEntityList()

    const fileInputRef = useRef<HTMLInputElement | null>(null)

    const handleUploadClick = () => {
        fileInputRef.current?.click()
    }

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        Papa.parse<Record<string, unknown>>(file, {
            header: true,
            skipEmptyLines: true,
            complete: (result: ParseResult<Record<string, unknown>>) => {
                console.log('Uploaded CSV data:', result.data)
            },
            error: (err: ParseError) => {
                console.error('CSV parse error:', err)
            },
        })

        e.target.value = ''
    }

    return (
        <div className="flex gap-3">
            {/* ===== DESKTOP (md and up) ===== */}
            <div className="hidden md:flex gap-3">
                
                
                <Button
                    variant="default"
                    // icon={<TbCloudUpload className="text-xl" />}
                    onClick={handleUploadClick}
                >   Bulk Action
                </Button>
                <Button
                    variant="default"
                    icon={<TbCloudUpload className="text-xl" />}
                    onClick={handleUploadClick}
                >
                    Upload
                </Button>

                <CSVLink
                    filename="customerList.csv"
                    data={entityList}
                >
                    <Button
                        variant="default"
                        icon={<TbCloudDownload className="text-xl" />}
                    >
                        Download
                    </Button>
                </CSVLink>

                <Button
                    variant="solid"
                    icon={<IoMdAdd className="text-xl" />}
                    onClick={() =>
                        navigate('/concepts/customers/customer-create')
                    }
                >
                    Add new
                </Button>
            </div>

            {/* ===== MOBILE (< md) ===== */}
            <div className="md:hidden">
                <Dropdown
                    placement="bottom-end"
                    renderTitle={
                        <Button
                            variant="default"
                            icon={<TbMenu2 className="text-xl" />}
                        />
                    }
                >
                    <DropdownItem onClick={handleUploadClick}>
                        <TbCloudUpload className="mr-2" />
                        Upload
                    </DropdownItem>

                    <CSVLink
                        filename="customerList.csv"
                        data={entityList}
                        className="block"
                    >
                        <DropdownItem>
                            <TbCloudDownload className="mr-2" />
                            Download
                        </DropdownItem>
                    </CSVLink>

                    <DropdownItem
                        onClick={() =>
                            navigate('/concepts/customers/customer-create')
                        }
                    >
                        <IoMdAdd className="mr-2" />
                        Add new
                    </DropdownItem>
                </Dropdown>
            </div>

            <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                hidden
                onChange={handleFileChange}
            />
        </div>
    )
}

export default EntityListActionTools
