'use client'

import { useState, useEffect } from 'react'
import { Card as CardType, Deck } from '@/types'
import { BookOpen, Clock, Target, TrendingUp, Play, Upload, BarChart3, Edit } from 'lucide-react'

interface DashboardProps {
  onStartPractice: (deckId?: string, reviewOnly?: boolean) => void
  onShowUpload: () => void
  onShowStats: () => void
  onEditDeck: (deckId: string) => void
}

interface DeckWithStats extends Deck {
  totalCards: number
  dueCards: number
}

export default function Dashboard({ onStartPractice, onShowUpload, onShowStats, onEditDeck }: DashboardProps) {
  const [decks, setDecks] = useState<DeckWithStats[]>([])
  const [stats, setStats] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setIsLoading(true)
      
      // Load decks and stats in parallel
      const [decksResponse, statsResponse] = await Promise.all([
        fetch('/api/decks'),
        fetch('/api/stats?days=7')
      ])

      if (decksResponse.ok) {
        const decksData = await decksResponse.json()
        setDecks(decksData)
      }

      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        setStats(statsData)
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  const totalDueCards = decks.reduce((sum, deck) => sum + deck.dueCards, 0)
  const totalCards = decks.reduce((sum, deck) => sum + deck.totalCards, 0)

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Learning Cards</h1>
        <p className="text-gray-600">Master languages with spaced repetition</p>
      </div>

      {/* Quick stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <BookOpen className="h-8 w-8 text-blue-500" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Total Cards</p>
                <p className="text-2xl font-bold text-gray-900">{totalCards}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-orange-500" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Due for Review</p>
                <p className="text-2xl font-bold text-gray-900">{totalDueCards}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <Target className="h-8 w-8 text-green-500" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Accuracy (7d)</p>
                <p className="text-2xl font-bold text-gray-900">{stats.overview.accuracy}%</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-purple-500" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Current Streak</p>
                <p className="text-2xl font-bold text-gray-900">{stats.overview.streak} days</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={() => onStartPractice(undefined, true)}
          disabled={totalDueCards === 0}
          className={`p-6 rounded-lg shadow text-left transition-colors ${
            totalDueCards > 0
              ? 'bg-blue-500 hover:bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
        >
          <Play className="h-8 w-8 mb-3" />
          <h3 className="text-lg font-semibold mb-2">Review Due Cards</h3>
          <p className="text-sm opacity-80">
            {totalDueCards > 0 ? `${totalDueCards} cards ready to review` : 'No cards due for review'}
          </p>
        </button>

        <button
          onClick={onShowUpload}
          className="p-6 bg-green-500 hover:bg-green-600 text-white rounded-lg shadow text-left transition-colors"
        >
          <Upload className="h-8 w-8 mb-3" />
          <h3 className="text-lg font-semibold mb-2">Upload Cards</h3>
          <p className="text-sm opacity-80">Add new cards from CSV or JSON files</p>
        </button>

        <button
          onClick={onShowStats}
          className="p-6 bg-purple-500 hover:bg-purple-600 text-white rounded-lg shadow text-left transition-colors"
        >
          <BarChart3 className="h-8 w-8 mb-3" />
          <h3 className="text-lg font-semibold mb-2">View Statistics</h3>
          <p className="text-sm opacity-80">Track your learning progress</p>
        </button>
      </div>

      {/* Decks */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Your Decks</h2>
        </div>
        
        {decks.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            <BookOpen className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>No decks created yet.</p>
            <p className="text-sm">Upload some cards to get started!</p>
          </div>
        ) : (
          <div className="divide-y">
            {decks.map((deck) => (
              <div key={deck.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900">{deck.name}</h3>
                    {deck.description && (
                      <p className="text-sm text-gray-500 mt-1">{deck.description}</p>
                    )}
                    <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                      <span>{deck.totalCards} cards</span>
                      <span className={deck.dueCards > 0 ? 'text-orange-600 font-medium' : ''}>
                        {deck.dueCards} due
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <button
                      onClick={() => onEditDeck(deck.id)}
                      className="px-3 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg text-sm font-medium transition-colors flex items-center space-x-1"
                      title="Edit deck"
                    >
                      <Edit className="h-3 w-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => onStartPractice(deck.id)}
                      className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors"
                    >
                      Practice All
                    </button>
                    {deck.dueCards > 0 && (
                      <button
                        onClick={() => onStartPractice(deck.id, true)}
                        className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-sm font-medium transition-colors"
                      >
                        Review ({deck.dueCards})
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}