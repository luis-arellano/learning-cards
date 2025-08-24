import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCardsForReview } from '@/lib/spaced-repetition'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const deckId = searchParams.get('deckId')
    const reviewOnly = searchParams.get('reviewOnly') === 'true'
    const limit = parseInt(searchParams.get('limit') || '20')

    let whereClause: any = {}
    if (deckId) {
      whereClause.deckId = deckId
    }

    const cards = await prisma.card.findMany({
      where: whereClause,
      include: {
        deck: {
          select: {
            name: true
          }
        }
      },
      orderBy: { nextReview: 'asc' },
      take: limit
    })

    if (reviewOnly) {
      const reviewCards = getCardsForReview(cards)
      return NextResponse.json(reviewCards)
    }

    return NextResponse.json(cards)

  } catch (error) {
    console.error('Get cards error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const cardId = searchParams.get('cardId')

    if (!cardId) {
      return NextResponse.json({ error: 'Card ID required' }, { status: 400 })
    }

    await prisma.card.delete({
      where: { id: cardId }
    })

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('Delete card error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}