import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { saveFile } from '@/lib/upload'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const image = formData.get('image') as File
    const cardId = formData.get('cardId') as string
    
    if (!image || !cardId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Validate file type
    if (!image.type.startsWith('image/')) {
      return NextResponse.json({ error: 'File must be an image' }, { status: 400 })
    }

    // Save image file
    const imagePath = await saveFile(image)
    
    // Update card with image path
    const updatedCard = await prisma.card.update({
      where: { id: cardId },
      data: { imagePath }
    })

    return NextResponse.json({ 
      success: true, 
      imagePath,
      card: updatedCard
    })

  } catch (error) {
    console.error('Image upload error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}