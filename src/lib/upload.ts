import { writeFile } from 'fs/promises'
import { join } from 'path'
import { randomUUID } from 'crypto'

export async function saveFile(file: File): Promise<string> {
  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)
  
  const fileExtension = file.name.split('.').pop()
  const filename = `${randomUUID()}.${fileExtension}`
  const filepath = join(process.cwd(), 'public', 'uploads', filename)
  
  await writeFile(filepath, buffer)
  return `/uploads/${filename}`
}

export function parseCSV(csvContent: string): Array<{foreignWord: string, translation: string}> {
  const lines = csvContent.split('\n').filter(line => line.trim())
  const result: Array<{foreignWord: string, translation: string}> = []
  
  for (let i = 1; i < lines.length; i++) { // Skip header
    const [foreignWord, translation] = lines[i].split(',').map(s => s.trim().replace(/"/g, ''))
    if (foreignWord && translation) {
      result.push({ foreignWord, translation })
    }
  }
  
  return result
}

export function parseJSON(jsonContent: string): Array<{foreignWord: string, translation: string}> {
  try {
    const data = JSON.parse(jsonContent)
    if (Array.isArray(data)) {
      return data.filter(item => item.foreignWord && item.translation)
    }
    return []
  } catch {
    return []
  }
}