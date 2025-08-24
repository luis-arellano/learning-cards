'use client'

import { useState, useEffect } from 'react'
import { Plus, Minus, Save, Copy, AlertCircle, CheckCircle, Trash2, ArrowLeft } from 'lucide-react'
import { Card, Deck } from '@/types'

interface EditDeckProps {
  deckId: string
  onBack: () => void
  onSaveSuccess: () => void
}

interface EditableCard {
  id?: string
  foreignWord: string
  translation: string
  language: string
  isNew?: boolean
}

export default function EditDeck({ deckId, onBack, onSaveSuccess }: EditDeckProps) {
  const [deck, setDeck] = useState<Deck | null>(null)
  const [deckName, setDeckName] = useState('')
  const [deckDescription, setDeckDescription] = useState('')
  const [cards, setCards] = useState<EditableCard[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [saveStatus, setSaveStatus] = useState<{
    type: 'success' | 'error' | null
    message: string
  }>({ type: null, message: '' })

  useEffect(() => {
    loadDeck()
  }, [deckId])

  const loadDeck = async () => {
    try {
      setIsLoading(true)
      const response = await fetch(`/api/decks/${deckId}/cards`)
      
      if (response.ok) {
        const deckData = await response.json()
        setDeck(deckData)
        setDeckName(deckData.name)
        setDeckDescription(deckData.description || '')
        setCards(deckData.cards.map((card: Card) => ({
          id: card.id,
          foreignWord: card.foreignWord,
          translation: card.translation,
          language: card.language,
          isNew: false
        })))
      } else {
        setSaveStatus({
          type: 'error',
          message: 'Failed to load deck'
        })
      }
    } catch (error) {
      setSaveStatus({
        type: 'error',
        message: 'Error loading deck'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const addCard = () => {
    const newCard: EditableCard = {
      foreignWord: '',
      translation: '',
      language: deck?.cards?.[0]?.language || 'es',
      isNew: true
    }
    setCards([...cards, newCard])
  }

  const removeCard = (index: number) => {
    if (cards.length > 1) {
      setCards(cards.filter((_, i) => i !== index))
    }
  }

  const updateCard = (index: number, field: keyof EditableCard, value: string) => {
    const updatedCards = cards.map((card, i) => 
      i === index ? { ...card, [field]: value } : card
    )
    setCards(updatedCards)
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>, index: number, field: 'foreignWord' | 'translation') => {
    const pastedText = e.clipboardData.getData('text')
    
    // Check if it's multi-line or tab-separated (spreadsheet data)
    if (pastedText.includes('\n') || pastedText.includes('\t')) {
      e.preventDefault()
      
      const lines = pastedText.split('\n').filter(line => line.trim())
      const newCards: EditableCard[] = []
      const currentLanguage = cards[index]?.language || 'es'
      
      lines.forEach((line) => {
        const parts = line.split('\t').map(part => part.trim())
        if (parts.length >= 2) {
          newCards.push({
            foreignWord: parts[0],
            translation: parts[1],
            language: currentLanguage,
            isNew: true
          })
        } else if (parts.length === 1 && parts[0]) {
          if (field === 'foreignWord') {
            newCards.push({
              foreignWord: parts[0],
              translation: '',
              language: currentLanguage,
              isNew: true
            })
          } else {
            newCards.push({
              foreignWord: '',
              translation: parts[0],
              language: currentLanguage,
              isNew: true
            })
          }
        }
      })
      
      if (newCards.length > 0) {
        // Replace cards starting from current index
        const beforeCards = cards.slice(0, index)
        const afterCards = cards.slice(index + 1)
        setCards([...beforeCards, ...newCards, ...afterCards])
        setSaveStatus({
          type: 'success',
          message: `Pasted ${newCards.length} cards from spreadsheet`
        })
      }
    }
  }

  const handleSave = async () => {
    const validCards = cards.filter(card => card.foreignWord.trim() && card.translation.trim())
    
    if (!deckName.trim()) {
      setSaveStatus({
        type: 'error',
        message: 'Please provide a deck name'
      })
      return
    }

    if (validCards.length === 0) {
      setSaveStatus({
        type: 'error',
        message: 'Please keep at least one valid card'
      })
      return
    }

    setIsSaving(true)
    setSaveStatus({ type: null, message: '' })

    try {
      const response = await fetch(`/api/decks/${deckId}/cards`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: deckName.trim(),
          description: deckDescription.trim() || null,
          cards: validCards.map(card => ({
            id: card.isNew ? undefined : card.id,
            foreignWord: card.foreignWord.trim(),
            translation: card.translation.trim(),
            language: card.language
          }))
        })
      })

      const result = await response.json()

      if (response.ok) {
        setSaveStatus({
          type: 'success',
          message: 'Deck updated successfully!'
        })
        onSaveSuccess()
        // Reload the deck to get updated data
        setTimeout(() => {
          loadDeck()
        }, 1000)
      } else {
        setSaveStatus({
          type: 'error',
          message: result.error || 'Save failed'
        })
      }
    } catch (error) {
      setSaveStatus({
        type: 'error',
        message: 'Network error occurred'
      })
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  if (!deck) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Deck not found</p>
        <button onClick={onBack} className="mt-4 text-blue-500 hover:text-blue-600">
          ← Back to Dashboard
        </button>
      </div>
    )
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-6 w-6" />
          </button>
          <h2 className="text-2xl font-bold">Edit Deck</h2>
        </div>
      </div>
      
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
              disabled={isSaving}
            />
          </div>

          <div>
            <label htmlFor="deckDescription" className="block text-sm font-medium text-gray-700 mb-1">
              Description (optional)
            </label>
            <input
              id="deckDescription"
              type="text"
              value={deckDescription}
              onChange={(e) => setDeckDescription(e.target.value)}
              placeholder="Enter description..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isSaving}
            />
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start space-x-2">
            <Copy className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">Editing tips:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Edit existing cards directly in the table</li>
                <li>Copy new data from Excel/Google Sheets and paste into any cell</li>
                <li>Add new rows with + or remove with -</li>
                <li>Statistics and progress will be preserved for existing cards</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="border border-gray-300 rounded-lg overflow-hidden mb-6">
        <table className="w-full">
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
            {cards.map((card, index) => (
              <tr key={`${card.id}-${index}`} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                <td className="px-4 py-2 border-b">
                  <input
                    type="text"
                    value={card.foreignWord}
                    onChange={(e) => updateCard(index, 'foreignWord', e.target.value)}
                    onPaste={(e) => handlePaste(e, index, 'foreignWord')}
                    placeholder="Enter foreign word..."
                    className="w-full px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    disabled={isSaving}
                  />
                </td>
                <td className="px-4 py-2 border-b">
                  <input
                    type="text"
                    value={card.translation}
                    onChange={(e) => updateCard(index, 'translation', e.target.value)}
                    onPaste={(e) => handlePaste(e, index, 'translation')}
                    placeholder="Enter English translation..."
                    className="w-full px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    disabled={isSaving}
                  />
                </td>
                <td className="px-4 py-2 border-b text-center">
                  <div className="flex items-center justify-center space-x-1">
                    {card.isNew && (
                      <span className="text-xs bg-green-100 text-green-800 px-1 rounded">new</span>
                    )}
                    <button
                      onClick={() => removeCard(index)}
                      disabled={cards.length <= 1 || isSaving}
                      className={`p-1 rounded hover:bg-gray-200 transition-colors ${
                        cards.length <= 1 ? 'text-gray-300 cursor-not-allowed' : 'text-red-600 hover:text-red-700'
                      }`}
                      title="Remove card"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                  </div>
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
            onClick={addCard}
            disabled={isSaving}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white rounded-lg font-medium transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Card</span>
          </button>
        </div>

        <div className="text-sm text-gray-600">
          {cards.filter(card => card.foreignWord.trim() && card.translation.trim()).length} valid cards
        </div>
      </div>

      {/* Save button */}
      <div className="flex justify-center">
        <button
          onClick={handleSave}
          disabled={isSaving || !deckName.trim()}
          className="flex items-center space-x-2 px-8 py-3 bg-green-500 hover:bg-green-600 disabled:bg-gray-300 text-white rounded-lg font-medium transition-colors"
        >
          {isSaving ? (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
          ) : (
            <Save className="h-5 w-5" />
          )}
          <span>{isSaving ? 'Saving Changes...' : 'Save Changes'}</span>
        </button>
      </div>

      {/* Status message */}
      {saveStatus.type && (
        <div className={`mt-4 flex items-center space-x-2 p-3 rounded-md ${
          saveStatus.type === 'success' 
            ? 'bg-green-50 text-green-800' 
            : 'bg-red-50 text-red-800'
        }`}>
          {saveStatus.type === 'success' ? (
            <CheckCircle className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <span className="text-sm">{saveStatus.message}</span>
        </div>
      )}
    </div>
  )
}