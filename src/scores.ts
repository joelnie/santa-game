type Result = { id: string; score: number; section: number }
const key = 'santa-snowball-run:top5'

function rank(results: Result[]) {
  return results.sort((a, b) => b.score - a.score || b.section - a.section).slice(0, 5)
}

export class HighScores {
  entries: Result[] = []
  persistent = true

  constructor() {
    try {
      const records = JSON.parse(localStorage.getItem(key) ?? '[]')
      if (!Array.isArray(records)) throw new SyntaxError('Invalid score list')
      this.entries = rank(records.filter(r => r && typeof r.id === 'string'
        && Number.isSafeInteger(r.score) && r.score > 0
        && Number.isSafeInteger(r.section) && r.section > 0))
    } catch (error) {
      if (!(error instanceof SyntaxError || error instanceof DOMException)) throw error
      this.persistent = false
    }
  }

  record(result: Result) {
    if (!result.score) return
    // Replace the live run in place so reloading or losing can't submit it twice.
    this.entries = rank([...this.entries.filter(r => r.id !== result.id), result])
    if (!this.persistent) return
    try {
      localStorage.setItem(key, JSON.stringify(this.entries))
    } catch (error) {
      if (!(error instanceof DOMException)) throw error
      this.persistent = false
    }
  }
}
