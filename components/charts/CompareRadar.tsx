"use client";

import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";

export const SERIES_COLORS = ["#00D4FF", "#3DDC97", "#FFB800"];

export type RadarSeries = {
  name: string;
  values: Record<string, number>;
};

/**
 * Radar comparativo genérico (jugadores o equipos).
 * `axes` define los ejes; cada serie aporta un valor 0-100 por eje.
 */
export function CompareRadar({
  axes,
  series,
}: {
  axes: { key: string; label: string }[];
  series: RadarSeries[];
}) {
  const data = axes.map((a) => {
    const row: Record<string, string | number> = { axis: a.label };
    series.forEach((s) => {
      row[s.name] = s.values[a.key] ?? 0;
    });
    return row;
  });

  return (
    <div className="h-[360px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} outerRadius="72%">
          <PolarGrid stroke="#26324F" />
          <PolarAngleAxis dataKey="axis" tick={{ fill: "#8A97B8", fontSize: 12 }} />
          <PolarRadiusAxis
            domain={[0, 100]}
            tick={{ fill: "#5A678F", fontSize: 10 }}
            axisLine={false}
          />
          {series.map((s, i) => {
            const color = SERIES_COLORS[i % SERIES_COLORS.length];
            return (
              <Radar
                key={s.name}
                name={s.name}
                dataKey={s.name}
                stroke={color}
                fill={color}
                fillOpacity={0.18}
                strokeWidth={2}
              />
            );
          })}
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Tooltip
            contentStyle={{
              background: "#141B2E",
              border: "1px solid #26324F",
              borderRadius: 12,
              color: "#E6ECFA",
            }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
