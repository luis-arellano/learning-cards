export interface Card {
  id: string
  foreignWord: string
  translation: string
  imagePath?: string | null
  language: string
  deckId?: string | null
  easeFactor: number
  interval: number
  repetition: number
  nextReview: Date
  createdAt: Date
  updatedAt: Date
}

export interface Deck {
  id: string
  name: string
  description?: string | null
  cards?: Card[]
  createdAt: Date
  updatedAt: Date
}

export interface PracticeSession {
  id: string
  cardId: string
  correct: boolean
  timeSpent: number
  createdAt: Date
}

export interface UploadData {
  foreignWord: string
  translation: string
  image?: File
}

export interface PracticeStats {
  totalCards: number
  correctAnswers: number
  incorrectAnswers: number
  averageTime: number
  streak: number
}