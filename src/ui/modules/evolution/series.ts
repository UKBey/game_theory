/**
 * Popülasyon serilerinin renkleri.
 *
 * Grafik, efsane ve simpleks aynı paletten beslensin diye tek yerde; bileşenden
 * ayrı dosyada, çünkü sabit + bileşen aynı modülden export edilirse Fast Refresh
 * çalışmaz.
 */
const SERIES_COLORS = ['#7c3aed', '#059669', '#d97706', '#0284c7', '#dc2626', '#0891b2']

export const seriesColor = (index: number) => SERIES_COLORS[index % SERIES_COLORS.length]!
