import api from './api'

export async function scrapeWebsiteRequest(url) {
  const { data } = await api.post('/scraper/scrape', { url })
  return data
}

export async function getScrapedHistoryRequest() {
  const { data } = await api.get('/scraper/scraped-data')
  return data
}

export async function getScrapedRecordRequest(id) {
  const { data } = await api.get(`/scraper/scraped-data/${id}`)
  return data
}

export async function deleteScrapedRecordRequest(id) {
  const { data } = await api.delete(`/scraper/scraped-data/${id}`)
  return data
}
