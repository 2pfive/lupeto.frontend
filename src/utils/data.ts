import { generateSeries } from "./chartGenerator"

export const markets = [

    {
        name: "S&P 500",
        symbol: "SPY",
        value: "5 208,17",
        variation: "+6,25%",
        chart: generateSeries({
            trend: 0.55,
            volatility: 0.9
        })
    },

    {
        name: "NASDAQ 100",
        symbol: "QQQ",
        value: "18 123,54",
        variation: "+7,41%",
        chart: generateSeries({
            trend: 0.9,
            volatility: 2
        })
    },

    {
        name: "MSCI World",
        symbol: "URTH",
        value: "94,52",
        variation: "+5,18%",
        chart: generateSeries({
            trend: 0.4,
            volatility: 0.6
        })
    },

    {
        name: "Gold",
        symbol: "GOLD",
        value: "2 342,10 $",
        variation: "+3,02%",
        chart: generateSeries({
            trend: 0.25,
            volatility: 1.3
        })
    }

]