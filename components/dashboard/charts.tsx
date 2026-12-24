"use client"

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts"

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  formatCompact,
  formatCount,
  formatLongMonth,
  formatMonth,
} from "@/lib/format"
import { cn } from "@/lib/utils"

type Series = { key: string; label: string }
type Point = { month: string } & Record<string, number | string>

// Series keep their colour by position. Both are checked for contrast and
// colour blindness in the light and the dark theme.
const colors = ["var(--chart-1)", "var(--chart-2)"]

function configFor(series: Series[]): ChartConfig {
  return Object.fromEntries(
    series.map(({ key, label }, index) => [
      key,
      { label, color: colors[index] },
    ])
  )
}

// The same numbers for people who cannot see the chart. The drawing itself is
// hidden from assistive technology, so its keyboard layer is switched off.
function DataTableForReaders({
  caption,
  data,
  series,
  format,
}: {
  caption: string
  data: Point[]
  series: Series[]
  format: (value: number) => string
}) {
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Month</th>
          {series.map(({ key, label }) => (
            <th key={key} scope="col">
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((point) => (
          <tr key={point.month}>
            <th scope="row">{formatLongMonth(point.month)}</th>
            {series.map(({ key }) => (
              <td key={key}>{format(Number(point[key]))}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

type MonthlyChartProps = {
  caption: string
  data: Point[]
  series: Series[]
  format?: (value: number) => string
  className?: string
}

const hasValues = (data: Point[], series: Series[]) =>
  data.some((point) => series.some(({ key }) => Number(point[key]) > 0))

function Empty({ className }: { className?: string }) {
  return (
    <p
      className={cn(
        "flex h-56 items-center justify-center rounded-lg bg-muted px-6 text-center text-muted-foreground",
        className
      )}
    >
      No activity in the last 12 months. The chart fills in as things happen.
    </p>
  )
}

function useParts({ series, format = formatCount }: MonthlyChartProps) {
  return {
    grid: <CartesianGrid vertical={false} />,
    x: (
      <XAxis
        dataKey="month"
        tickFormatter={formatMonth}
        tickLine={false}
        axisLine={false}
        tickMargin={8}
        minTickGap={12}
      />
    ),
    y: (
      <YAxis
        width={40}
        allowDecimals={false}
        tickFormatter={formatCompact}
        tickLine={false}
        axisLine={false}
      />
    ),
    tooltip: (
      <ChartTooltip
        content={
          <ChartTooltipContent
            labelFormatter={(_, items) =>
              formatLongMonth(String(items?.[0]?.payload?.month))
            }
            formatter={(value, name, item) => (
              <span className="flex w-full items-center gap-2">
                <span
                  aria-hidden
                  className="size-2.5 rounded-sm"
                  style={{ background: item.color }}
                />
                <span className="text-muted-foreground">
                  {series.find(({ key }) => key === name)?.label}
                </span>
                <span className="ml-auto pl-4 font-semibold tabular-nums">
                  {format(Number(value))}
                </span>
              </span>
            )}
          />
        }
      />
    ),
    legend:
      series.length > 1 ? (
        <ChartLegend content={<ChartLegendContent />} />
      ) : null,
  }
}

export function MonthlyBars(props: MonthlyChartProps) {
  const { caption, data, series, format = formatCount, className } = props
  const parts = useParts(props)
  if (!hasValues(data, series)) return <Empty className={className} />
  return (
    <>
      <ChartContainer
        aria-hidden
        config={configFor(series)}
        className={cn("aspect-auto h-56 w-full", className)}
      >
        <BarChart
          accessibilityLayer={false}
          data={data}
          margin={{ top: 8, right: 0, left: 0 }}
          barGap={2}
        >
          {parts.grid}
          {parts.x}
          {parts.y}
          {parts.tooltip}
          {parts.legend}
          {series.map(({ key }) => (
            <Bar
              key={key}
              dataKey={key}
              fill={`var(--color-${key})`}
              radius={[4, 4, 0, 0]}
              maxBarSize={24}
            />
          ))}
        </BarChart>
      </ChartContainer>
      <DataTableForReaders
        caption={caption}
        data={data}
        series={series}
        format={format}
      />
    </>
  )
}

export function MonthlyLines(props: MonthlyChartProps) {
  const { caption, data, series, format = formatCount, className } = props
  const parts = useParts(props)
  if (!hasValues(data, series)) return <Empty className={className} />
  return (
    <>
      <ChartContainer
        aria-hidden
        config={configFor(series)}
        className={cn("aspect-auto h-56 w-full", className)}
      >
        <LineChart
          accessibilityLayer={false}
          data={data}
          margin={{ top: 8, right: 8, left: 0 }}
        >
          {parts.grid}
          {parts.x}
          {parts.y}
          {parts.tooltip}
          {parts.legend}
          {series.map(({ key }) => (
            <Line
              key={key}
              type="monotone"
              dataKey={key}
              stroke={`var(--color-${key})`}
              strokeWidth={2}
              strokeLinecap="round"
              dot={false}
              activeDot={{ r: 5, stroke: "var(--card)", strokeWidth: 2 }}
            />
          ))}
        </LineChart>
      </ChartContainer>
      <DataTableForReaders
        caption={caption}
        data={data}
        series={series}
        format={format}
      />
    </>
  )
}

// Compares a handful of named amounts. Plain HTML, so every number is text.
export function BarList({
  items,
  empty,
}: {
  items: { label: string; value: number; detail?: string }[]
  empty: string
}) {
  const largest = Math.max(...items.map(({ value }) => value), 0)
  if (!largest) return <p className="text-muted-foreground">{empty}</p>
  return (
    <ul className="space-y-3.5">
      {items.map(({ label, value, detail }) => (
        <li key={label} title={detail}>
          <div className="mb-1 flex justify-between gap-3 text-sm">
            <span className="truncate">{label}</span>
            <span className="font-semibold tabular-nums">
              {formatCount(value)}
            </span>
          </div>
          <div className="h-2.5 rounded-r-sm bg-muted">
            <div
              className="h-full rounded-r-sm bg-chart-1"
              style={{ width: `${(value / largest) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
