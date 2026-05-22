"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const palette = ["#4f46e5", "#10b981", "#f59e0b", "#e11d48", "#0ea5e9", "#8b5cf6", "#14b8a6"];

export function BarMetricChart({ data, x = "name", y = "count" }: { data: Record<string, unknown>[]; x?: string; y?: string }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey={x} fontSize={12} tickLine={false} axisLine={false} />
        <YAxis fontSize={12} tickLine={false} axisLine={false} />
        <Tooltip />
        <Bar dataKey={y} radius={[8, 8, 0, 0]} fill="#4f46e5" />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function PieMetricChart({ data }: { data: { name: string; count?: number; value?: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} dataKey={(data[0]?.count !== undefined ? "count" : "value") as string} nameKey="name" innerRadius={58} outerRadius={90} paddingAngle={3}>
          {data.map((_, index) => (
            <Cell key={index} fill={palette[index % palette.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function TrendChart({ data }: { data: Record<string, unknown>[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="leads" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.32} />
            <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="month" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis fontSize={12} tickLine={false} axisLine={false} />
        <Tooltip />
        <Area type="monotone" dataKey="leads" stroke="#4f46e5" fill="url(#leads)" strokeWidth={2} />
        <Line type="monotone" dataKey="conversions" stroke="#10b981" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function MultiLineChart({ data }: { data: Record<string, unknown>[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="month" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis fontSize={12} tickLine={false} axisLine={false} />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="leads" stroke="#4f46e5" strokeWidth={2} />
        <Line type="monotone" dataKey="conversions" stroke="#10b981" strokeWidth={2} />
        <Line type="monotone" dataKey="lost" stroke="#e11d48" strokeWidth={2} />
      </LineChart>
    </ResponsiveContainer>
  );
}
