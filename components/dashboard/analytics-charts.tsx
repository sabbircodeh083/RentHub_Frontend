"use client"

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
} from "recharts"
import { Card } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { formatCurrency } from "@/lib/format"
import type { AnalyticsSeriesPoint } from "@/lib/types"

type AnalyticsChartsProps = {
  bookings: AnalyticsSeriesPoint[]
  revenue: AnalyticsSeriesPoint[]
  /** "Revenue" for admins, "Earnings" for owners. */
  revenueLabel?: string
}

export function AnalyticsCharts({
  bookings,
  revenue,
  revenueLabel = "Revenue",
}: AnalyticsChartsProps) {
  const bookingsConfig: ChartConfig = {
    value: { label: "Bookings", color: "var(--chart-1)" },
  }
  const revenueConfig: ChartConfig = {
    value: { label: revenueLabel, color: "var(--chart-2)" },
  }

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Card className="gap-2 p-5 sm:p-6">
        <div>
          <h2 className="font-heading text-lg font-semibold text-foreground">
            Monthly bookings
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Number of bookings created over the last 6 months.
          </p>
        </div>
        <ChartContainer
          config={bookingsConfig}
          className="mt-4 aspect-auto h-64 w-full"
        >
          <BarChart data={bookings} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="dashed" />}
            />
            <Bar
              dataKey="value"
              fill="var(--color-value)"
              radius={[6, 6, 0, 0]}
              maxBarSize={46}
            />
          </BarChart>
        </ChartContainer>
      </Card>

      <Card className="gap-2 p-5 sm:p-6">
        <div>
          <h2 className="font-heading text-lg font-semibold text-foreground">
            Monthly {revenueLabel.toLowerCase()}
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Successful payments collected over the last 6 months (USD).
          </p>
        </div>
        <ChartContainer
          config={revenueConfig}
          className="mt-4 aspect-auto h-64 w-full"
        >
          <AreaChart data={revenue} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
            <defs>
              <linearGradient id="fillRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-value)" stopOpacity={0.35} />
                <stop offset="95%" stopColor="var(--color-value)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  indicator="line"
                  formatter={(value) => (
                    <span className="font-medium text-foreground">
                      {formatCurrency(Number(value))}
                    </span>
                  )}
                />
              }
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="var(--color-value)"
              strokeWidth={2.5}
              fill="url(#fillRevenue)"
              dot={{ r: 3, strokeWidth: 0, fill: "var(--color-value)" }}
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        </ChartContainer>
      </Card>
    </div>
  )
}
