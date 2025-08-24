'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/types'
import FlashCard from './FlashCard'
import { CheckCircle, XCircle, Clock, RotateCcw } from 'lucide-react'

interface PracticeSessionProps {
  deckId?: string
  reviewOnly?: boolean
  onComplete: (stats: any) => void
}

export default function PracticeSession({ deckId, reviewOnly = false, onComplete }: PracticeSessionProps) {
  const [cards, setCards] = useState<Card[]>([])
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [sessionStats, setSessionStats] = useState({
    correct: 0,
    incorrect: 0,
    totalTime: 0,
    startTime: Date.now()
  })
  const [isComplete, setIsComplete] = useState(false)

  useEffect(() => {
    loadCards()
  }, [deckId, reviewOnly])

  const loadCards = async () => {
    try {
      setIsLoading(true)
      const params = new URLSearchParams()
      if (deckId) params.append('deckId', deckId)
      if (reviewOnly) params.append('reviewOnly', 'true')
      params.append('limit', '20')

      const response = await fetch(`/api/cards?${params}`)
      const data = await response.json()
      
      if (response.ok) {
        setCards(data)
        if (data.length === 0) {
          setIsComplete(true)
        }
      } else {
        console.error('Failed to load cards:', data.error)
      }
    } catch (error) {
      console.error('Error loading cards:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAnswer = async (correct: boolean, timeSpent: number) => {
    const currentCard = cards[currentCardIndex]
    
    try {
      // Record practice session
      const response = await fetch('/api/practice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cardId: currentCard.id,
          correct,
          timeSpent
        })
      })

      if (response.ok) {
        // Update session stats
        setSessionStats(prev => ({
          correct: prev.correct + (correct ? 1 : 0),
          incorrect: prev.incorrect + (correct ? 0 : 1),
          totalTime: prev.totalTime + timeSpent,
          startTime: prev.startTime
        }))

        // Move to next card or complete session
        if (currentCardIndex < cards.length - 1) {
          setCurrentCardIndex(currentCardIndex + 1)
        } else {
          setIsComplete(true)
        }
      }
    } catch (error) {
      console.error('Error recording practice:', error)
    }
  }

  const restartSession = () => {
    setCurrentCardIndex(0)
    setSessionStats({
      correct: 0,
      incorrect: 0,
      totalTime: 0,
      startTime: Date.now()
    })
    setIsComplete(false)
    loadCards()
  }

  const completeSession = () => {
    const finalStats = {
      ...sessionStats,
      totalTime: Date.now() - sessionStats.startTime,
      accuracy: sessionStats.correct / (sessionStats.correct + sessionStats.incorrect) * 100,
      cardsStudied: sessionStats.correct + sessionStats.incorrect
    }
    onComplete(finalStats)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  if (cards.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-600 mb-4">
          {reviewOnly ? 'No cards due for review!' : 'No cards found!'}
        </h2>
        <p className="text-gray-500">
          {reviewOnly ? 'Come back later when more cards are due.' : 'Upload some cards to start practicing.'}
        </p>
      </div>
    )
  }

  if (isComplete) {
    const accuracy = sessionStats.correct + sessionStats.incorrect > 0 
      ? Math.round((sessionStats.correct / (sessionStats.correct + sessionStats.incorrect)) * 100)
      : 0
    const avgTime = sessionStats.correct + sessionStats.incorrect > 0
      ? Math.round(sessionStats.totalTime / (sessionStats.correct + sessionStats.incorrect) / 1000)
      : 0

    return (
      <div className="text-center py-12 max-w-md mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-3xl font-bold text-green-600 mb-6">Session Complete!</h2>
          
          <div className="space-y-4 mb-8">
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="font-medium">Correct</span>
              </div>
              <span className="text-2xl font-bold text-green-600">{sessionStats.correct}</span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <XCircle className="h-5 w-5 text-red-600" />
                <span className="font-medium">Incorrect</span>
              </div>
              <span className="text-2xl font-bold text-red-600">{sessionStats.incorrect}</span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <Clock className="h-5 w-5 text-blue-600" />
                <span className="font-medium">Accuracy</span>
              </div>
              <span className="text-2xl font-bold text-blue-600">{accuracy}%</span>
            </div>
            
            <div className="text-sm text-gray-500">
              Average time per card: {avgTime}s
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={restartSession}
              className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Practice Again</span>
            </button>
            
            <button
              onClick={completeSession}
              className="w-full px-6 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    )
  }

  const currentCard = cards[currentCardIndex]
  const progress = ((currentCardIndex + 1) / cards.length) * 100

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Card {currentCardIndex + 1} of {cards.length}</span>
          <span>{sessionStats.correct} correct, {sessionStats.incorrect} incorrect</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Flash card */}
      <FlashCard
        card={currentCard}
        onAnswer={handleAnswer}
      />
    </div>
  )
}