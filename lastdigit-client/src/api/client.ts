/**
 * Centralized API client for communicating with lastdigit-server.
 *
 * In production / APK builds, set VITE_API_URL to your live server URL.
 * e.g. https://api.lastdigit.com
 *
 * In development, the Vite dev-server proxy forwards /api → localhost:5000.
 */

// In Capacitor (APK), there's no dev proxy — we need the absolute URL.
// VITE_API_URL should be set to your production server in .env.production
export const API_BASE_URL = import.meta.env.VITE_API_URL

export interface User {
    id: number
    name: string
    email: string
    role: 'user' | 'admin'
}

export interface DrawItem {
    id: number
    drawDate: string
    dateFormatted?: string
    session: 'morning' | 'day' | 'evening'
    singleDigit: string | null
    doubleDigit: string | null
    tripleDigit: string | null
    resultImage: string | null
    drawNumber?: string | null
}

export interface FormattedRow {
    date: string
    rawDate?: string
    morning: string
    day: string
    evening: string
}

export interface ResultSets {
    single: FormattedRow[]
    double: FormattedRow[]
    triple: FormattedRow[]
}

export interface LotteryResponse {
    success: boolean
    total?: number
    page?: number
    totalPages?: number
    results: ResultSets
    draws: DrawItem[]
}

export interface LatestLotteryResponse {
    success: boolean
    drawDate: string
    dateFormatted: string
    results: ResultSets
    sessions: DrawItem[]
}

// ── Auth helpers ─────────────────────────────────────────────────────────────
const TOKEN_KEY = 'lastdigit_token'

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY)
export const setToken = (token: string): void => localStorage.setItem(TOKEN_KEY, token)
export const removeToken = (): void => localStorage.removeItem(TOKEN_KEY)

const authHeaders = (): Record<string, string> => {
    const token = getToken()
    const headers: Record<string, string> = {
        Accept: 'application/json',
    }
    if (token) {
        headers['Authorization'] = `Bearer ${token}`
    }
    return headers
}

// ── Auth API ─────────────────────────────────────────────────────────────────
export async function loginUser(email: string, password: string): Promise<{ success: boolean; token?: string; user?: User; message?: string }> {
    try {
        const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        })
        const data = await res.json()
        if (data.success && data.token) {
            setToken(data.token)
        }
        return data
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Login failed'
        return { success: false, message }
    }
}

export async function registerUser(name: string, email: string, password: string): Promise<{ success: boolean; token?: string; user?: User; message?: string }> {
    try {
        const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password }),
        })
        const data = await res.json()
        if (data.success && data.token) {
            setToken(data.token)
        }
        return data
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Registration failed'
        return { success: false, message }
    }
}

export async function getCurrentUser(): Promise<User | null> {
    const token = getToken()
    if (!token) return null
    try {
        const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
            headers: authHeaders(),
        })
        if (!res.ok) {
            removeToken()
            return null
        }
        const data = await res.json()
        return data.user || null
    } catch {
        return null
    }
}

export function logoutUser(): void {
    removeToken()
}

// ── Lottery API ──────────────────────────────────────────────────────────────
function formatDrawDate(dateStr: string): string {
    if (!dateStr) return ''
    const parts = String(dateStr).split('-')
    if (parts.length !== 3) return dateStr
    const [year, month, day] = parts
    const dateObj = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)))
    return dateObj.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
    })
}

function buildResultSetsFromDraws(draws: DrawItem[]): ResultSets {
    const dateMap = new Map<string, Partial<Record<DrawItem['session'], DrawItem>>>()

    for (const draw of draws) {
        if (!dateMap.has(draw.drawDate)) {
            dateMap.set(draw.drawDate, {})
        }
        dateMap.get(draw.drawDate)![draw.session] = draw
    }

    const single: FormattedRow[] = []
    const double: FormattedRow[] = []
    const triple: FormattedRow[] = []

    for (const [dateStr, sessions] of dateMap.entries()) {
        const morning = sessions.morning
        const day = sessions.day
        const evening = sessions.evening
        const date =
            morning?.dateFormatted ||
            day?.dateFormatted ||
            evening?.dateFormatted ||
            formatDrawDate(dateStr)

        single.push({
            date,
            rawDate: dateStr,
            morning: morning?.singleDigit ?? '-',
            day: day?.singleDigit ?? '-',
            evening: evening?.singleDigit ?? '-',
        })
        double.push({
            date,
            rawDate: dateStr,
            morning: morning?.doubleDigit ?? '-',
            day: day?.doubleDigit ?? '-',
            evening: evening?.doubleDigit ?? '-',
        })
        triple.push({
            date,
            rawDate: dateStr,
            morning: morning?.tripleDigit ?? '-',
            day: day?.tripleDigit ?? '-',
            evening: evening?.tripleDigit ?? '-',
        })
    }

    return { single, double, triple }
}

function sliceResultSets(results: ResultSets, maxDraws: number): ResultSets {
    return {
        single: (results.single || []).slice(0, maxDraws),
        double: (results.double || []).slice(0, maxDraws),
        triple: (results.triple || []).slice(0, maxDraws),
    }
}

async function fetchLotteryResults(
    lottery: 'singapore' | 'dear',
    maxDraws?: number
): Promise<LotteryResponse> {
    const label = lottery === 'singapore' ? 'Singapore' : 'Dear'

    if (!maxDraws) {
        const res = await fetch(`${API_BASE_URL}/api/${lottery}`, {
            headers: authHeaders(),
        })
        if (!res.ok) {
            throw new Error(`Failed to fetch ${label} results (HTTP ${res.status})`)
        }
        return res.json()
    }

    // Each draw date can contain up to 3 sessions (morning, day, evening)
    const limit = maxDraws * 3
    const firstRes = await fetch(`${API_BASE_URL}/api/${lottery}?limit=${limit}`, {
        headers: authHeaders(),
    })
    if (!firstRes.ok) {
        throw new Error(`Failed to fetch ${label} results (HTTP ${firstRes.status})`)
    }
    const firstData: LotteryResponse = await firstRes.json()

    const totalPages = firstData.totalPages ?? 1
    const firstPage = firstData.page ?? 1
    const firstCount = firstData.results?.single?.length ?? 0

    if (firstCount >= maxDraws || firstPage >= totalPages) {
        return {
            ...firstData,
            results: sliceResultSets(firstData.results, maxDraws),
        }
    }

    // Fallback if server clamps limit below maxDraws * 3
    const allDraws: DrawItem[] = [...(firstData.draws || [])]
    const seenDates = new Set(allDraws.map((d) => d.drawDate))
    let nextPage = firstPage + 1
    const maxPageSafety = 10

    while (nextPage <= totalPages && seenDates.size <= maxDraws && nextPage <= maxPageSafety) {
        const pageRes = await fetch(
            `${API_BASE_URL}/api/${lottery}?limit=${limit}&page=${nextPage}`,
            { headers: authHeaders() }
        )
        if (!pageRes.ok) break
        const pageData: LotteryResponse = await pageRes.json()
        const pageDraws = pageData.draws || []
        if (pageDraws.length === 0) break

        for (const draw of pageDraws) {
            allDraws.push(draw)
            seenDates.add(draw.drawDate)
        }
        nextPage++
    }

    return {
        ...firstData,
        draws: allDraws,
        results: sliceResultSets(buildResultSetsFromDraws(allDraws), maxDraws),
    }
}

export async function getSingaporeResults(maxDraws?: number): Promise<LotteryResponse> {
    return fetchLotteryResults('singapore', maxDraws)
}
export async function getSingaporeLatest(): Promise<LatestLotteryResponse> {
    const res = await fetch(`${API_BASE_URL}/api/singapore/latest`, {
        headers: authHeaders(),
    })
    if (!res.ok) {
        throw new Error(`Failed to fetch latest Singapore results (HTTP ${res.status})`)
    }
    return res.json()
}

export async function getDearResults(maxDraws?: number): Promise<LotteryResponse> {
    return fetchLotteryResults('dear', maxDraws)
}

export async function getDearLatest(): Promise<LatestLotteryResponse> {
    const res = await fetch(`${API_BASE_URL}/api/dear/latest`, {
        headers: authHeaders(),
    })
    if (!res.ok) {
        throw new Error(`Failed to fetch latest Dear results (HTTP ${res.status})`)
    }
    return res.json()
}

export async function getLotteryByDate(
    lottery: 'singapore' | 'dear',
    date: string
): Promise<LotteryResponse> {
    const res = await fetch(`${API_BASE_URL}/api/${lottery}?date=${encodeURIComponent(date)}`, {
        headers: authHeaders(),
    })
    if (!res.ok) {
        throw new Error(`Failed to fetch ${lottery} results for ${date} (HTTP ${res.status})`)
    }
    return res.json()
}
