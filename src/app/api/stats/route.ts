import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const deckId = searchParams.get('deckId')
    const days = parseInt(searchParams.get('days') || '7')

    const since = new Date()
    since.setDate(since.getDate() - days)

    let whereClause: any = {
      createdAt: {
        gte: since
      }
    }

    if (deckId) {
      whereClause.card = {
        deckId
      }
    }

    // Get practice sessions
    const sessions = await prisma.practiceSession.findMany({
      where: whereClause,
      include: {
        card: {
          include: {
            deck: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    // Calculate stats
    const totalSessions = sessions.length
    const correctSessions = sessions.filter(s => s.correct).length
    const incorrectSessions = sessions.filter(s => !s.correct).length
    const accuracy = totalSessions > 0 ? Math.round((correctSessions / totalSessions) * 100) : 0
    const averageTime = totalSessions > 0 ? Math.round(sessions.reduce((sum, s) => sum + s.timeSpent, 0) / totalSessions / 1000) : 0

    // Cards by difficulty
    const allCards = await prisma.card.findMany({
      where: deckId ? { deckId } : {}
    })

    const easyCards = allCards.filter(c => c.easeFactor >= 2.5).length
    const mediumCards = allCards.filter(c => c.easeFactor >= 1.8 && c.easeFactor < 2.5).length
    const hardCards = allCards.filter(c => c.easeFactor < 1.8).length

    // Due cards
    const now = new Date()
    const dueCards = allCards.filter(c => new Date(c.nextReview) <= now).length

    // Daily practice data for chart
    const dailyData: Record<string, { correct: number; incorrect: number; date: string }> = {}
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      dailyData[dateStr] = { correct: 0, incorrect: 0, date: dateStr }
    }

    sessions.forEach(session => {
      const dateStr = session.createdAt.toISOString().split('T')[0]
      if (dailyData[dateStr]) {
        if (session.correct) {
          dailyData[dateStr].correct++
        } else {
          dailyData[dateStr].incorrect++
        }
      }
    })

    const practiceChart = Object.values(dailyData)

    // Current streak
    let streak = 0
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    let checkDate = new Date(today)
    while (true) {
      const dateStr = checkDate.toISOString().split('T')[0]
      const dayData = dailyData[dateStr]
      
      if (!dayData || (dayData.correct + dayData.incorrect === 0)) {
        break
      }
      
      streak++
      checkDate.setDate(checkDate.getDate() - 1)
    }

    return NextResponse.json({
      overview: {
        totalSessions,
        correctSessions,
        incorrectSessions,
        accuracy,
        averageTime,
        totalCards: allCards.length,
        dueCards,
        streak
      },
      difficulty: {
        easy: easyCards,
        medium: mediumCards,
        hard: hardCards
      },
      practiceChart,
      recentSessions: sessions.slice(0, 10).map(session => ({
        id: session.id,
        correct: session.correct,
        timeSpent: session.timeSpent,
        createdAt: session.createdAt,
        card: {
          foreignWord: session.card.foreignWord,
          translation: session.card.translation,
          deck: session.card.deck?.name
        }
      }))
    })

  } catch (error) {
    console.error('Get stats error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}