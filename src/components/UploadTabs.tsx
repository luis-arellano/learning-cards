'use client'

import { useState } from 'react'
import { Table2, Upload } from 'lucide-react'
import FileUpload from './FileUpload'
import TableUpload from './TableUpload'

interface UploadTabsProps {
  onUploadSuccess: (data: any) => void
}

export default function UploadTabs({ onUploadSuccess }: UploadTabsProps) {
  const [activeTab, setActiveTab] = useState<'table' | 'file'>('table')

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Tab buttons */}
      <div className="flex border-b border-gray-200 mb-6">
        <button
          onClick={() => setActiveTab('table')}
          className={`flex items-center space-x-2 px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
            activeTab === 'table'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Table2 className="h-4 w-4" />
          <span>Copy & Paste Table</span>
        </button>
        
        <button
          onClick={() => setActiveTab('file')}
          className={`flex items-center space-x-2 px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
            activeTab === 'file'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Upload className="h-4 w-4" />
          <span>Upload File</span>
        </button>
      </div>

      {/* Tab content */}
      <div>
        {activeTab === 'table' && (
          <TableUpload onUploadSuccess={onUploadSuccess} />
        )}
        
        {activeTab === 'file' && (
          <FileUpload onUploadSuccess={onUploadSuccess} />
        )}
      </div>
    </div>
  )
}