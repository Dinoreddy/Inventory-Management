"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface WeeklyStockData {
  week: string;
  products: number;
  value: number;
}

interface WeeklyStockGraphProps {
  data: WeeklyStockData[];
}

export default function WeeklyStockGraph({ data }: WeeklyStockGraphProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-6">
        Weekly Stock Overview
      </h2>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorProducts" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="week" stroke="#6b7280" style={{ fontSize: "12px" }} />
          <YAxis stroke="#6b7280" style={{ fontSize: "12px" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
            }}
            formatter={(
              value: number | undefined,
              name: string | undefined,
            ) => {
              if (value === undefined || name === undefined) return [0, ""];
              if (name === "Total Value (₹)") {
                return [`₹${value.toFixed(2)}`, name];
              }
              return [value, name];
            }}
          />
          <Area
            type="monotone"
            dataKey="products"
            stroke="#3b82f6"
            fillOpacity={1}
            fill="url(#colorProducts)"
            name="Products Added"
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#10b981"
            fillOpacity={1}
            fill="url(#colorValue)"
            name="Total Value (₹)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
