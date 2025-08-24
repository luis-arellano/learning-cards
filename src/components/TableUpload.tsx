'use client'

import { useState, useRef, useEffect } from 'react'
import { Plus, Minus, Upload, Copy, AlertCircle, CheckCircle, Trash2 } from 'lucide-react'

interface TableUploadProps {
  onUploadSuccess: (data: any) => void
}

interface TableRow {
  id: string
  foreignWord: string
  translation: string
}

export default function TableUpload({ onUploadSuccess }: TableUploadProps) {
  const [rows, setRows] = useState<TableRow[]>([
    { id: '1', foreignWord: '', translation: '' }
  ])
  const [deckName, setDeckName] = useState('')
  const [language, setLanguage] = useState('es')
  const [isUploading, setIsUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<{
    type: 'success' | 'error' | null
    message: string
  }>({ type: null, message: '' })
  const tableRef = useRef<HTMLTableElement>(null)

  const addRow = () => {
    const newRow: TableRow = {
      id: Date.now().toString(),
      foreignWord: '',
      translation: ''
    }
    setRows([...rows, newRow])
  }

  const removeRow = (id: string) => {
    if (rows.length > 1) {
      setRows(rows.filter(row => row.id !== id))
    }
  }

  const updateRow = (id: string, field: 'foreignWord' | 'translation', value: string) => {
    setRows(rows.map(row => 
      row.id === id ? { ...row, [field]: value } : row
    ))
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>, rowId: string, field: 'foreignWord' | 'translation') => {
    const pastedText = e.clipboardData.getData('text')
    
    // Check if it's multi-line or tab-separated (spreadsheet data)
    if (pastedText.includes('\n') || pastedText.includes('\t')) {
      e.preventDefault()
      
      const lines = pastedText.split('\n').filter(line => line.trim())
      const newRows: TableRow[] = []
      
      lines.forEach((line, index) => {
        const parts = line.split('\t').map(part => part.trim())
        if (parts.length >= 2) {
          newRows.push({
            id: (Date.now() + index).toString(),
            foreignWord: parts[0],
            translation: parts[1]
          })
        } else if (parts.length === 1 && parts[0]) {
          // Single column paste
          if (field === 'foreignWord') {
            newRows.push({
              id: (Date.now() + index).toString(),
              foreignWord: parts[0],
              translation: ''
            })
          } else {
            newRows.push({
              id: (Date.now() + index).toString(),
              foreignWord: '',
              translation: parts[0]
            })
          }
        }
      })
      
      if (newRows.length > 0) {
        // Replace current rows with pasted data
        setRows(newRows)
        setUploadStatus({
          type: 'success',
          message: `Pasted ${newRows.length} rows from spreadsheet`
        })
      }
    }
  }

  const clearTable = () => {
    setRows([{ id: '1', foreignWord: '', translation: '' }])
    setUploadStatus({ type: null, message: '' })
  }

  const handleUpload = async () => {
    const validRows = rows.filter(row => row.foreignWord.trim() && row.translation.trim())
    
    if (!deckName.trim()) {
      setUploadStatus({
        type: 'error',
        message: 'Please provide a deck name'
      })
      return
    }

    if (validRows.length === 0) {
      setUploadStatus({
        type: 'error',
        message: 'Please add at least one card with both foreign word and translation'
      })
      return
    }

    setIsUploading(true)
    setUploadStatus({ type: null, message: '' })

    try {
      const response = await fetch('/api/upload-cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cards: validRows.map(row => ({
            foreignWord: row.foreignWord.trim(),
            translation: row.translation.trim()
          })),
          deckName: deckName.trim(),
          language
        })
      })

      const result = await response.json()

      if (response.ok) {
        setUploadStatus({
          type: 'success',
          message: `Successfully created ${result.cardsCreated} cards!`
        })
        onUploadSuccess(result)
        setDeckName('')
        clearTable()
      } else {
        setUploadStatus({
          type: 'error',
          message: result.error || 'Upload failed'
        })
      }
    } catch (error) {
      setUploadStatus({
        type: 'error',
        message: 'Network error occurred'
      })
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4 text-center">Create Learning Cards</h2>
      
      <div className="space-y-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="deckName" className="block text-sm font-medium text-gray-700 mb-1">
              Deck Name
            </label>
            <input
              id="deckName"
              type="text"
              value={deckName}
              onChange={(e) => setDeckName(e.target.value)}
              placeholder="Enter deck name..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isUploading}
            />
          </div>

          <div>
            <label htmlFor="language" className="block text-sm font-medium text-gray-700 mb-1">
              Foreign Language
            </label>
            <select
              id="language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isUploading}
            >
              <option value="ru">Russian</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
              <option value="it">Italian</option>
              <option value="pt">Portuguese</option>
              <option value="ja">Japanese</option>
              <option value="ko">Korean</option>
              <option value="zh">Chinese</option>
            </select>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start space-x-2">
            <Copy className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">How to use:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Type directly in the table below</li>
                <li>Copy 2-column data from Excel/Google Sheets and paste into any cell</li>
                <li>Use Tab to move between cells</li>
                <li>Click + to add more rows or - to remove rows</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="border border-gray-300 rounded-lg overflow-hidden mb-6">
        <table ref={tableRef} className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">
                Foreign Word
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">
                English Translation
              </th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-700 border-b w-16">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                <td className="px-4 py-2 border-b">
                  <input
                    type="text"
                    value={row.foreignWord}
                    onChange={(e) => updateRow(row.id, 'foreignWord', e.target.value)}
                    onPaste={(e) => handlePaste(e, row.id, 'foreignWord')}
                    placeholder="Enter foreign word..."
                    className="w-full px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    disabled={isUploading}
                  />
                </td>
                <td className="px-4 py-2 border-b">
                  <input
                    type="text"
                    value={row.translation}
                    onChange={(e) => updateRow(row.id, 'translation', e.target.value)}
                    onPaste={(e) => handlePaste(e, row.id, 'translation')}
                    placeholder="Enter English translation..."
                    className="w-full px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    disabled={isUploading}
                  />
                </td>
                <td className="px-4 py-2 border-b text-center">
                  <button
                    onClick={() => removeRow(row.id)}
                    disabled={rows.length <= 1 || isUploading}
                    className={`p-1 rounded hover:bg-gray-200 transition-colors ${
                      rows.length <= 1 ? 'text-gray-300 cursor-not-allowed' : 'text-red-600 hover:text-red-700'
                    }`}
                    title="Remove row"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Table controls */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex space-x-2">
          <button
            onClick={addRow}
            disabled={isUploading}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white rounded-lg font-medium transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Row</span>
          </button>
          
          <button
            onClick={clearTable}
            disabled={isUploading}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-500 hover:bg-gray-600 disabled:bg-gray-300 text-white rounded-lg font-medium transition-colors"
          >
            <Trash2 className="h-4 w-4" />
            <span>Clear All</span>
          </button>
        </div>

        <div className="text-sm text-gray-600">
          {rows.filter(row => row.foreignWord.trim() && row.translation.trim()).length} valid cards
        </div>
      </div>

      {/* Upload button */}
      <div className="flex justify-center">
        <button
          onClick={handleUpload}
          disabled={isUploading || !deckName.trim()}
          className="flex items-center space-x-2 px-8 py-3 bg-green-500 hover:bg-green-600 disabled:bg-gray-300 text-white rounded-lg font-medium transition-colors"
        >
          {isUploading ? (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
          ) : (
            <Upload className="h-5 w-5" />
          )}
          <span>{isUploading ? 'Creating Cards...' : 'Create Cards'}</span>
        </button>
      </div>

      {/* Status message */}
      {uploadStatus.type && (
        <div className={`mt-4 flex items-center space-x-2 p-3 rounded-md ${
          uploadStatus.type === 'success' 
            ? 'bg-green-50 text-green-800' 
            : 'bg-red-50 text-red-800'
        }`}>
          {uploadStatus.type === 'success' ? (
            <CheckCircle className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <span className="text-sm">{uploadStatus.message}</span>
        </div>
      )}
    </div>
  )
}