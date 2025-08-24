import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { saveFile, parseCSV, parseJSON } from '@/lib/upload'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const deckName = formData.get('deckName') as string
    const language = formData.get('language') as string || 'es'
    
    if (!file || !deckName) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Create or find deck
    let deck = await prisma.deck.findFirst({
      where: { name: deckName }
    })
    
    if (!deck) {
      deck = await prisma.deck.create({
        data: {
          name: deckName,
          description: `Imported deck: ${deckName}`
        }
      })
    }

    const fileContent = await file.text()
    let cards: Array<{foreignWord: string, translation: string}> = []

    // Parse based on file type
    if (file.name.endsWith('.csv')) {
      cards = parseCSV(fileContent)
    } else if (file.name.endsWith('.json')) {
      cards = parseJSON(fileContent)
    } else {
      return NextResponse.json({ error: 'Unsupported file type' }, { status: 400 })
    }

    if (cards.length === 0) {
      return NextResponse.json({ error: 'No valid cards found in file' }, { status: 400 })
    }

    // Create cards in database
    const createdCards = await Promise.all(
      cards.map(cardData =>
        prisma.card.create({
          data: {
            foreignWord: cardData.foreignWord,
            translation: cardData.translation,
            language,
            deckId: deck!.id
          }
        })
      )
    )

    return NextResponse.json({ 
      success: true, 
      cardsCreated: createdCards.length,
      deckId: deck.id 
    })

  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}