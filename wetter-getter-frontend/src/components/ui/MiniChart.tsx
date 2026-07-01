"use client";
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Line, LineChart } from "recharts";

export function Spark({
  data,
  color = "#38bdf8",
  height = 90,
  fill = true,
}: {
  data: { x: string | number; y: number }[];
  color?: string;
  height?: number;
  fill?: boolean;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      {fill ? (
        <AreaChart data={data} margin={{ top: 6, right: 4, bottom: 0, left: 4 }}>
          <defs>
            <linearGradient id={`g-${color}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.35} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="x" hide />
          <YAxis hide domain={["dataMin - 2", "dataMax + 2"]} />
          <Tooltip
            contentStyle={{ background: "rgba(11,22,40,0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, fontSize: 12, color: "#f8fafc" }}
            labelStyle={{ color: "#94a3b8" }}
          />
          <Area type="monotone" dataKey="y" stroke={color} strokeWidth={2} fill={`url(#g-${color})`} />
        </AreaChart>
      ) : (
        <LineChart data={data} margin={{ top: 6, right: 4, bottom: 0, left: 4 }}>
          <XAxis dataKey="x" hide />
          <YAxis hide domain={["dataMin - 1", "dataMax + 1"]} />
          <Tooltip contentStyle={{ background: "rgba(11,22,40,0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, fontSize: 12, color: "#f8fafc" }} />
          <Line type="monotone" dataKey="y" stroke={color} strokeWidth={2} dot={false} />
        </LineChart>
      )}
    </ResponsiveContainer>
  );
}
