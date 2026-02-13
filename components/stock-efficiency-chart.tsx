"use client";

import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";

interface StockEfficiencyData {
  name: string;
  value: number;
  percentage: number;
  color: string;
}

interface StockEfficiencyChartProps {
  data: StockEfficiencyData[];
}

export default function StockEfficiencyChart({
  data,
}: StockEfficiencyChartProps) {
  const inStockItem = data.find((item) => item.name === "In Stock");

  return (
    <div className="bg-white rounded-lg border shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-900">Efficiency</h2>
      </div>
      <div className="relative flex items-center justify-center">
        <ResponsiveContainer width={250} height={250}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={90}
              outerRadius={125}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">
              {inStockItem?.percentage ?? 0}%
            </div>
            <div className="text-sm text-gray-600">In Stock</div>
          </div>
        </div>
      </div>
      <div className="mt-6 space-y-2">
        {data.map((item, index) => (
          <div
            key={index}
            className="flex items-center justify-between text-sm text-gray-600"
          >
            <div className="flex items-center space-x-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span>
                {item.name} ({item.percentage}%)
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
