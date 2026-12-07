import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'

export type DigitType = 'single' | 'double' | 'triple'

export type DrawResult = {
    date: string
    morning: string
    day: string
    evening: string
}

export type ResultSets = Record<DigitType, DrawResult[]>

const digitOptions: { value: DigitType; label: string; hint: string }[] = [
    { value: 'single', label: 'Single', hint: '1 digit' },
    { value: 'double', label: 'Double', hint: '2 digits' },
    { value: 'triple', label: 'Triple', hint: '3 digits' },
]

export function ResultHistory({
    title,
    eyebrow,
    results,
    loading = false,
}: {
    title: string
    eyebrow: string
    results: ResultSets
    loading?: boolean
}) {
    const [digitType, setDigitType] = useState<DigitType>('single')
    const [searchQuery, setSearchQuery] = useState('')

    const activeResults = useMemo(() => results?.[digitType] || [], [results, digitType])

    const requiredDigits = digitType === 'single' ? 1 : digitType === 'double' ? 2 : 3
    const cleanQuery = searchQuery.trim()
    const isSearchActive = cleanQuery.length === requiredDigits

    const handleDigitTypeChange = (newType: DigitType) => {
        setDigitType(newType)
        setSearchQuery('')
    }

    const isCellMatch = (val: string | undefined | null, q: string): boolean => {
        if (!q || !val) return false
        return String(val).trim() === q.trim()
    }

    const displayedResults = useMemo(() => {
        if (!isSearchActive) {
            return activeResults
        }
        return activeResults.filter(
            (r) =>
                isCellMatch(r.morning, cleanQuery) ||
                isCellMatch(r.day, cleanQuery) ||
                isCellMatch(r.evening, cleanQuery)
        )
    }, [activeResults, isSearchActive, cleanQuery])

    const placeholderText = useMemo(() => {
        if (digitType === 'single') return 'Enter 1 digit to search (0-9)...'
        if (digitType === 'double') return 'Enter 2 digits to search (00-99)...'
        return 'Enter 3 digits to search (000-999)...'
    }, [digitType])

    return (
        <div className="history-shell">
            <header className="history-header">
                <Link className="back-link" to="/">
                    <span className="back-arrow">←</span>
                    Home
                </Link>
                <span className="official-pill">Official results</span>
            </header>

            <main className="history-main">
                <div className="history-title">
                    <span>{eyebrow}</span>
                    <h1>{title}</h1>
                    <p>Live winning numbers by draw date and session.</p>
                </div>

                <div className="digit-toggle" role="group" aria-label="Choose lottery digit type">
                    {digitOptions.map((option) => (
                        <button
                            aria-pressed={digitType === option.value}
                            className={digitType === option.value ? 'active' : ''}
                            key={option.value}
                            onClick={() => handleDigitTypeChange(option.value)}
                            type="button"
                        >
                            <strong>{option.label}</strong>
                            <span>{option.hint}</span>
                        </button>
                    ))}
                </div>

                {/* ── Search Bar ── */}
                <div className="history-search-card">
                    <div className="history-search-box">
                        <svg
                            className="history-search-icon"
                            viewBox="0 0 20 20"
                            fill="none"
                            stroke="currentColor"
                            aria-hidden="true"
                        >
                            <circle cx="8.5" cy="8.5" r="5.5" strokeWidth="2" />
                            <path d="M13 13L17.5 17.5" strokeWidth="2" strokeLinecap="round" />
                        </svg>

                        <input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            maxLength={requiredDigits}
                            placeholder={placeholderText}
                            value={searchQuery}
                            onChange={(e) => {
                                const val = e.target.value.replace(/\D/g, '').slice(0, requiredDigits)
                                setSearchQuery(val)
                            }}
                            className="history-search-input"
                            aria-label={`Search ${digitType} digit results`}
                        />

                        <div className="history-search-meta">
                            <span className="history-digit-counter">
                                {cleanQuery.length}/{requiredDigits}
                            </span>
                            {cleanQuery.length > 0 && (
                                <button
                                    type="button"
                                    className="history-search-clear"
                                    onClick={() => setSearchQuery('')}
                                    title="Clear search"
                                    aria-label="Clear search"
                                >
                                    ✕
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="history-search-status">
                        {cleanQuery.length > 0 && !isSearchActive ? (
                            <span className="status-hint">
                                Enter {requiredDigits - cleanQuery.length} more digit
                                {requiredDigits - cleanQuery.length > 1 ? 's' : ''} to show results
                            </span>
                        ) : isSearchActive ? (
                            <span className="status-active">
                                Highlighting digit &quot;{cleanQuery}&quot; · {displayedResults.length}{' '}
                                {displayedResults.length === 1 ? 'match' : 'matches'} found
                            </span>
                        ) : (
                            <span className="status-hint">
                                Type {requiredDigits} digit{requiredDigits > 1 ? 's' : ''} to find & highlight winning numbers
                            </span>
                        )}
                    </div>
                </div>

                <section className="result-table-card" aria-live="polite">
                    <div className="table-summary">
                        <div>
                            <span>{isSearchActive ? 'Search results' : 'Showing'}</span>
                            <strong>
                                {isSearchActive
                                    ? `Digit "${cleanQuery}" (${digitOptions.find((option) => option.value === digitType)?.label})`
                                    : `${digitOptions.find((option) => option.value === digitType)?.label} digit`}
                            </strong>
                        </div>
                        <span>
                            {loading
                                ? 'Connecting...'
                                : isSearchActive
                                ? `${displayedResults.length} found`
                                : `${activeResults.length} draws`}
                        </span>
                    </div>

                    <div className="result-table-scroll">
                        <table className="result-table">
                            <thead>
                                <tr>
                                    <th scope="col">Date</th>
                                    <th scope="col">
                                        MOR
                                        <span>Morning</span>
                                    </th>
                                    <th scope="col">
                                        DAY
                                        <span>Day</span>
                                    </th>
                                    <th scope="col">
                                        EVN
                                        <span>Evening</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={4} style={{ padding: '2.5rem 1rem', color: 'var(--muted)', textAlign: 'center' }}>
                                            Fetching live results from server...
                                        </td>
                                    </tr>
                                ) : displayedResults.length > 0 ? (
                                    displayedResults.map((result, index) => {
                                        const morMatch = isSearchActive && isCellMatch(result.morning, cleanQuery)
                                        const dayMatch = isSearchActive && isCellMatch(result.day, cleanQuery)
                                        const evnMatch = isSearchActive && isCellMatch(result.evening, cleanQuery)

                                        return (
                                            <tr
                                                className={index === 0 && !isSearchActive ? 'latest-row' : ''}
                                                key={result.date || index}
                                            >
                                                <th scope="row">
                                                    {index === 0 && !isSearchActive && (
                                                        <span className="latest-label">Latest</span>
                                                    )}
                                                    {result.date}
                                                </th>
                                                <td className={morMatch ? 'cell-highlight' : ''}>
                                                    {result.morning}
                                                </td>
                                                <td className={dayMatch ? 'cell-highlight' : ''}>
                                                    {result.day}
                                                </td>
                                                <td className={evnMatch ? 'cell-highlight' : ''}>
                                                    {result.evening}
                                                </td>
                                            </tr>
                                        )
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={4} style={{ padding: '2.5rem 1rem', color: 'var(--muted)', textAlign: 'center' }}>
                                            {isSearchActive ? (
                                                <>
                                                    No draws found containing digit &quot;{cleanQuery}&quot;.
                                                    <div style={{ marginTop: '0.75rem' }}>
                                                        <button
                                                            type="button"
                                                            className="search-reset-btn"
                                                            onClick={() => setSearchQuery('')}
                                                        >
                                                            Clear search
                                                        </button>
                                                    </div>
                                                </>
                                            ) : (
                                                'No published results found in database.'
                                            )}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                <p className="table-note">
                    MOR = Morning · DAY = Day · EVN = Evening
                </p>
            </main>
        </div>
    )
}
