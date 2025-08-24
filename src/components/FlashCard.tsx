'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Volume2, RotateCcw } from 'lucide-react'
import Image from 'next/image'
import { Card } from '@/types'

interface FlashCardProps {
  card: Card
  onAnswer: (correct: boolean, timeSpent: number) => void
  showAnswer?: boolean
}

export default function FlashCard({ card, onAnswer, showAnswer = false }: FlashCardProps) {
  const [isFlipped, setIsFlipped] = useState(showAnswer)
  const [startTime] = useState(Date.now())

  const handleFlip = () => {
    setIsFlipped(!isFlipped)
  }

  const handleAnswer = (correct: boolean) => {
    const timeSpent = Date.now() - startTime
    onAnswer(correct, timeSpent)
  }

  const speakText = (text: string, language: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = language === 'es' ? 'es-ES' : 
                       language === 'fr' ? 'fr-FR' :
                       language === 'de' ? 'de-DE' :
                       language === 'it' ? 'it-IT' :
                       language === 'pt' ? 'pt-PT' :
                       language === 'ja' ? 'ja-JP' :
                       language === 'ko' ? 'ko-KR' :
                       language === 'zh' ? 'zh-CN' : 'en-US'
      utterance.rate = 0.8
      speechSynthesis.speak(utterance)
    }
  }

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="relative w-80 h-60 cursor-pointer" onClick={handleFlip}>
        <motion.div
          className="relative w-full h-full"
          initial={false}
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, type: "spring" }}
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Front of card */}
          <motion.div
            className="absolute inset-0 w-full h-full rounded-lg shadow-lg bg-blue-500 text-white flex flex-col items-center justify-center p-6"
            style={{ backfaceVisibility: "hidden" }}
          >
            <div className="text-center flex-1 flex flex-col justify-center">
              {card.imagePath && (
                <div className="mb-4">
                  <Image
                    src={card.imagePath}
                    alt={card.foreignWord}
                    width={100}
                    height={100}
                    className="rounded-lg mx-auto object-cover"
                  />
                </div>
              )}
              <h2 className="text-2xl font-bold mb-2">{card.foreignWord}</h2>
              <div className="flex items-center justify-center space-x-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    speakText(card.foreignWord, card.language)
                  }}
                  className="p-2 bg-blue-600 hover:bg-blue-700 rounded-full transition-colors"
                  title="Pronounce word"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
                <span className="text-sm opacity-75">Click to flip</span>
              </div>
            </div>
          </motion.div>

          {/* Back of card */}
          <motion.div
            className="absolute inset-0 w-full h-full rounded-lg shadow-lg bg-green-500 text-white flex flex-col items-center justify-center p-6"
            style={{ 
              backfaceVisibility: "hidden", 
              transform: "rotateY(180deg)" 
            }}
          >
            <div className="text-center flex-1 flex flex-col justify-center">
              <h2 className="text-2xl font-bold mb-4">{card.translation}</h2>
              <div className="flex items-center justify-center space-x-2 mb-4">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    speakText(card.translation, 'en')
                  }}
                  className="p-2 bg-green-600 hover:bg-green-700 rounded-full transition-colors"
                  title="Pronounce translation"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
                <span className="text-sm opacity-75">Click to flip back</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Control buttons */}
      <div className="flex space-x-4">
        <button
          onClick={handleFlip}
          className="flex items-center space-x-2 px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Flip</span>
        </button>
      </div>

      {/* Answer buttons (only show when flipped) */}
      {isFlipped && (
        <div className="flex space-x-4">
          <button
            onClick={() => handleAnswer(false)}
            className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors"
          >
            Incorrect
          </button>
          <button
            onClick={() => handleAnswer(true)}
            className="px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors"
          >
            Correct
          </button>
        </div>
      )}
    </div>
  )
}