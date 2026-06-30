export interface ChartOptions {
    points?: number
    start?: number
    trend?: number
    volatility?: number
}

export function generateSeries({
    points = 35,
    start = 100,
    trend = 0.9,
    volatility = 1.8,
}: ChartOptions = {}) {

    const values: number[] = []

    let current = start

    for (let i = 0; i < points; i++) {

        const noise = (Math.random() - 0.5) * volatility

        current += trend + noise

        values.push(Number(current.toFixed(2)))
    }

    return values
}