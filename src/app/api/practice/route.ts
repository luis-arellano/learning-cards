import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { calculateNextReview } from '@/lib/spaced-repetition'

export async function POST(request: NextRequest) {
  try {
    const { cardId, correct, timeSpent } = await request.json()
    
    if (!cardId || typeof correct !== 'boolean' || typeof timeSpent !== 'number') {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Get the card
    const card = await prisma.card.findUnique({
      where: { id: cardId }
    })

    if (!card) {
      return NextResponse.json({ error: 'Card not found' }, { status: 404 })
    }

    // Calculate next review using spaced repetition
    const spacedRepetitionUpdate = calculateNextReview(card, correct)

    // Update card with new spaced repetition data
    const updatedCard = await prisma.card.update({
      where: { id: cardId },
      data: spacedRepetitionUpdate
    })

    // Record practice session
    const practiceSession = await prisma.practiceSession.create({
      data: {
        cardId,
        correct,
        timeSpent
      }
    })

    return NextResponse.json({
      success: true,
      practiceSession,
      updatedCard
    })

  } catch (error) {
    console.error('Practice session error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}