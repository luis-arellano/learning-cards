import { Card } from '@/types'

export interface SpacedRepetitionUpdate {
  easeFactor: number
  interval: number
  repetition: number
  nextReview: Date
}

export function calculateNextReview(
  card: Card,
  correct: boolean,
  quality: number = correct ? 4 : 1 // 1-5 scale, where 3+ is considered correct
): SpacedRepetitionUpdate {
  let { easeFactor, interval, repetition } = card

  // Calculate new ease factor
  easeFactor = Math.max(1.3, easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)))

  if (correct) {
    if (repetition === 0) {
      interval = 1
    } else if (repetition === 1) {
      interval = 6
    } else {
      interval = Math.round(interval * easeFactor)
    }
    repetition += 1
  } else {
    // Reset repetition count and set short interval for review
    repetition = 0
    interval = 1
  }

  const nextReview = new Date()
  nextReview.setDate(nextReview.getDate() + interval)

  return {
    easeFactor,
    interval,
    repetition,
    nextReview
  }
}

export function getCardsForReview(cards: Card[]): Card[] {
  const now = new Date()
  return cards
    .filter(card => new Date(card.nextReview) <= now)
    .sort((a, b) => new Date(a.nextReview).getTime() - new Date(b.nextReview).getTime())
}

export function getDifficultyCards(cards: Card[], difficulty: 'easy' | 'medium' | 'hard'): Card[] {
  return cards.filter(card => {
    if (difficulty === 'easy') return card.easeFactor >= 2.5
    if (difficulty === 'medium') return card.easeFactor >= 1.8 && card.easeFactor < 2.5
    return card.easeFactor < 1.8
  })
}