import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const { cards, deckName, language = 'es' } = await request.json()
    
    if (!cards || !Array.isArray(cards) || cards.length === 0) {
      return NextResponse.json({ error: 'Cards array is required' }, { status: 400 })
    }

    if (!deckName?.trim()) {
      return NextResponse.json({ error: 'Deck name is required' }, { status: 400 })
    }

    // Validate cards
    const validCards = cards.filter(card => 
      card.foreignWord?.trim() && card.translation?.trim()
    )

    if (validCards.length === 0) {
      return NextResponse.json({ error: 'No valid cards found' }, { status: 400 })
    }

    // Create or find deck
    let deck = await prisma.deck.findFirst({
      where: { name: deckName.trim() }
    })
    
    if (!deck) {
      deck = await prisma.deck.create({
        data: {
          name: deckName.trim(),
          description: `Deck created with ${validCards.length} cards`
        }
      })
    }

    // Create cards in database
    const createdCards = await Promise.all(
      validCards.map(cardData =>
        prisma.card.create({
          data: {
            foreignWord: cardData.foreignWord.trim(),
            translation: cardData.translation.trim(),
            language,
            deckId: deck!.id
          }
        })
      )
    )

    return NextResponse.json({ 
      success: true, 
      cardsCreated: createdCards.length,
      deckId: deck.id,
      deckName: deck.name
    })

  } catch (error) {
    console.error('Upload cards error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}