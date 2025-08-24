import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const decks = await prisma.deck.findMany({
      include: {
        cards: {
          select: {
            id: true,
            nextReview: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    const decksWithStats = decks.map(deck => ({
      ...deck,
      totalCards: deck.cards.length,
      dueCards: deck.cards.filter(card => new Date(card.nextReview) <= new Date()).length
    }))

    return NextResponse.json(decksWithStats)

  } catch (error) {
    console.error('Get decks error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name, description } = await request.json()
    
    if (!name?.trim()) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }

    const deck = await prisma.deck.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null
      }
    })

    return NextResponse.json(deck)

  } catch (error) {
    console.error('Create deck error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}