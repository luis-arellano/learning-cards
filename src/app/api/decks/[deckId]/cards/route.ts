import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { deckId: string } }
) {
  try {
    const deckId = params.deckId

    // Get deck with cards
    const deck = await prisma.deck.findUnique({
      where: { id: deckId },
      include: {
        cards: {
          orderBy: { createdAt: 'asc' }
        }
      }
    })

    if (!deck) {
      return NextResponse.json({ error: 'Deck not found' }, { status: 404 })
    }

    return NextResponse.json(deck)

  } catch (error) {
    console.error('Get deck cards error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { deckId: string } }
) {
  try {
    const deckId = params.deckId
    const { name, description, cards } = await request.json()

    if (!name?.trim()) {
      return NextResponse.json({ error: 'Deck name is required' }, { status: 400 })
    }

    // Update deck info
    const updatedDeck = await prisma.deck.update({
      where: { id: deckId },
      data: {
        name: name.trim(),
        description: description?.trim() || null
      }
    })

    // Handle card updates if provided
    if (cards && Array.isArray(cards)) {
      const validCards = cards.filter(card => 
        card.foreignWord?.trim() && card.translation?.trim()
      )

      // Get existing cards
      const existingCards = await prisma.card.findMany({
        where: { deckId },
        select: { id: true }
      })

      const existingCardIds = existingCards.map(card => card.id)
      const updatedCardIds: string[] = []

      // Update existing cards and create new ones
      for (const cardData of validCards) {
        if (cardData.id && existingCardIds.includes(cardData.id)) {
          // Update existing card
          await prisma.card.update({
            where: { id: cardData.id },
            data: {
              foreignWord: cardData.foreignWord.trim(),
              translation: cardData.translation.trim(),
              language: cardData.language || 'es'
            }
          })
          updatedCardIds.push(cardData.id)
        } else {
          // Create new card
          const newCard = await prisma.card.create({
            data: {
              foreignWord: cardData.foreignWord.trim(),
              translation: cardData.translation.trim(),
              language: cardData.language || 'es',
              deckId
            }
          })
          updatedCardIds.push(newCard.id)
        }
      }

      // Delete cards that were removed
      const cardsToDelete = existingCardIds.filter(id => !updatedCardIds.includes(id))
      if (cardsToDelete.length > 0) {
        await prisma.card.deleteMany({
          where: {
            id: { in: cardsToDelete }
          }
        })
      }
    }

    return NextResponse.json({ 
      success: true,
      deck: updatedDeck
    })

  } catch (error) {
    console.error('Update deck error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}