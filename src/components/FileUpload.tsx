'use client'

import { useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, FileText, AlertCircle, CheckCircle } from 'lucide-react'

interface FileUploadProps {
  onUploadSuccess: (data: any) => void
}

export default function FileUpload({ onUploadSuccess }: FileUploadProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<{
    type: 'success' | 'error' | null
    message: string
  }>({ type: null, message: '' })
  const [deckName, setDeckName] = useState('')
  const [language, setLanguage] = useState('es')

  const onDrop = async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (!file || !deckName.trim()) {
      setUploadStatus({
        type: 'error',
        message: 'Please provide a deck name and select a file'
      })
      return
    }

    setIsUploading(true)
    setUploadStatus({ type: null, message: '' })

    const formData = new FormData()
    formData.append('file', file)
    formData.append('deckName', deckName.trim())
    formData.append('language', language)

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      const result = await response.json()

      if (response.ok) {
        setUploadStatus({
          type: 'success',
          message: `Successfully uploaded ${result.cardsCreated} cards!`
        })
        onUploadSuccess(result)
        setDeckName('')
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

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/json': ['.json']
    },
    multiple: false,
    disabled: isUploading
  })

  return (
    <div className="w-full max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4 text-center">Upload Learning Cards</h2>
      
      <div className="space-y-4">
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

        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
            isDragActive
              ? 'border-blue-400 bg-blue-50'
              : isUploading
              ? 'border-gray-300 bg-gray-50 cursor-not-allowed'
              : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
          }`}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center space-y-2">
            {isUploading ? (
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            ) : (
              <Upload className="h-8 w-8 text-gray-400" />
            )}
            <FileText className="h-6 w-6 text-gray-400" />
            <p className="text-sm text-gray-600">
              {isDragActive
                ? 'Drop the file here...'
                : isUploading
                ? 'Uploading...'
                : 'Drag & drop a CSV or JSON file here, or click to select'}
            </p>
            <p className="text-xs text-gray-500">
              CSV format: foreignWord,translation<br/>
              JSON format: [{`"foreignWord": "hola", "translation": "hello"`}]
            </p>
          </div>
        </div>

        {uploadStatus.type && (
          <div className={`flex items-center space-x-2 p-3 rounded-md ${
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
    </div>
  )
}