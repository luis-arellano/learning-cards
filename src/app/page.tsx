'use client'

import { useState } from 'react'
import Dashboard from '@/components/Dashboard'
import UploadTabs from '@/components/UploadTabs'
import PracticeSession from '@/components/PracticeSession'
import Statistics from '@/components/Statistics'
import EditDeck from '@/components/EditDeck'

type View = 'dashboard' | 'upload' | 'practice' | 'stats' | 'edit'

export default function Home() {
  const [currentView, setCurrentView] = useState<View>('dashboard')
  const [practiceConfig, setPracticeConfig] = useState<{
    deckId?: string
    reviewOnly?: boolean
  }>({})
  const [editDeckId, setEditDeckId] = useState<string>('')

  const startPractice = (deckId?: string, reviewOnly?: boolean) => {
    setPracticeConfig({ deckId, reviewOnly })
    setCurrentView('practice')
  }

  const startEdit = (deckId: string) => {
    setEditDeckId(deckId)
    setCurrentView('edit')
  }

  const handlePracticeComplete = (stats: any) => {
    console.log('Practice session completed:', stats)
    setCurrentView('dashboard')
  }

  const handleUploadSuccess = (data: any) => {
    console.log('Upload successful:', data)
    setCurrentView('dashboard')
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {currentView === 'dashboard' && (
          <Dashboard
            onStartPractice={startPractice}
            onShowUpload={() => setCurrentView('upload')}
            onShowStats={() => setCurrentView('stats')}
            onEditDeck={startEdit}
          />
        )}

        {currentView === 'upload' && (
          <div>
            <div className="mb-6 text-center">
              <button
                onClick={() => setCurrentView('dashboard')}
                className="text-blue-500 hover:text-blue-600 font-medium"
              >
                ← Back to Dashboard
              </button>
            </div>
            <UploadTabs onUploadSuccess={handleUploadSuccess} />
          </div>
        )}

        {currentView === 'practice' && (
          <div>
            <div className="mb-6 text-center">
              <button
                onClick={() => setCurrentView('dashboard')}
                className="text-blue-500 hover:text-blue-600 font-medium"
              >
                ← Back to Dashboard
              </button>
            </div>
            <PracticeSession
              deckId={practiceConfig.deckId}
              reviewOnly={practiceConfig.reviewOnly}
              onComplete={handlePracticeComplete}
            />
          </div>
        )}

        {currentView === 'stats' && (
          <Statistics onBack={() => setCurrentView('dashboard')} />
        )}

        {currentView === 'edit' && (
          <EditDeck
            deckId={editDeckId}
            onBack={() => setCurrentView('dashboard')}
            onSaveSuccess={() => {
              console.log('Deck updated successfully')
              // Stay on edit view to see the updated data
            }}
          />
        )}
      </div>
    </div>
  )
}
