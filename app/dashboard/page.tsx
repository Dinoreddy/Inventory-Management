import StockEfficiencyChart from "@/components/stock-efficiency-chart";
import WeeklyStockGraph from "@/components/weekly-stock-graph";
import { getUserData } from "@/lib/auth/auth";
import prisma from "@/lib/db";
import { TrendingUp } from "lucide-react";
import EmptyState from "@/components/empty-state";
import { PackageOpen } from "lucide-react";

export default async function DashboardPage() {
  const user = await getUserData();
  const userId = user.id;

  const [totalProducts, lowStockProducts, allProducts] = await Promise.all([
    prisma.product.count({ where: { userId } }),
    prisma.product.count({
      where: { userId, lowStockAt: { not: null }, quantity: { lte: 5 } },
    }),

    prisma.product.findMany({
      where: { userId },
      select: {
        price: true,
        quantity: true,
        createdAt: true,
      },
    }),
  ]);

  const totalValue = allProducts.reduce(
    (total, product) =>
      total + Number(product.price) * Number(product.quantity),
    0,
  );

  const recentProducts = await prisma.product.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  // Show empty state if no products
  if (totalProducts === 0) {
    return (
      <>
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold">Dashboard</h1>
              <p className="text-sm text-gray-500">Welcome to your dashboard</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm">
          <EmptyState
            icon={<PackageOpen className="h-16 w-16" />}
            title="Welcome to your inventory!"
            description="Start managing your inventory by adding your first product."
            actionLabel="Add Product"
            actionHref="/add-product"
          />
        </div>
      </>
    );
  }

  // Calculate weekly stock data (last 12 weeks)
  const now = new Date();
  const weeklyData: { week: string; products: number; value: number }[] = [];

  for (let i = 11; i >= 0; i--) {
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - i * 7 - now.getDay());
    weekStart.setHours(0, 0, 0, 0);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    const weekLabel = `Week ${12 - i}`;

    weeklyData.push({
      week: weekLabel,
      products: 0,
      value: 0,
    });
  }

  allProducts.forEach((product) => {
    const productDate = new Date(product.createdAt);

    for (let i = 0; i < weeklyData.length; i++) {
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - (11 - i) * 7 - now.getDay());
      weekStart.setHours(0, 0, 0, 0);

      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);

      if (productDate >= weekStart && productDate <= weekEnd) {
        weeklyData[i].products += 1;
        weeklyData[i].value += Number(product.price) * product.quantity;
        break;
      }
    }
  });

  const inStockCount = allProducts.filter((p) => Number(p.quantity) > 5).length;
  const lowStockCount = allProducts.filter(
    (p) => Number(p.quantity) <= 5 && Number(p.quantity) >= 1,
  ).length;
  const outOfStockCount = allProducts.filter(
    (p) => Number(p.quantity) === 0,
  ).length;

  const inStockPercentage =
    totalProducts > 0 ? Math.round((inStockCount / totalProducts) * 100) : 0;
  const lowStockPercentage =
    totalProducts > 0 ? Math.round((lowStockCount / totalProducts) * 100) : 0;
  const outOfStockPercentage =
    totalProducts > 0 ? Math.round((outOfStockCount / totalProducts) * 100) : 0;

  const stockEfficiencyData = [
    {
      name: "In Stock",
      value: inStockCount,
      percentage: inStockPercentage,
      color: "#10b981", // green
    },
    {
      name: "Low Stock",
      value: lowStockCount,
      percentage: lowStockPercentage,
      color: "#f59e0b", // amber
    },
    {
      name: "Out of Stock",
      value: outOfStockCount,
      percentage: outOfStockPercentage,
      color: "#ef4444", // red
    },
  ];

  return (
    <>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Dashboard</h1>
            <p className="text-sm text-gray-500">Welcome to your dashboard</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Key Metrics */}
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-6 ">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">
            Key Metrics
          </h2>
          <div className="grid grid-cols-3 gap-6">
            <div className="text-center">
              <p className="text-sm text-gray-800">Total Products</p>
              <p className="text-2xl font-bold">{totalProducts}</p>
              <div className="flex items-center gap-2 justify-center">
                <TrendingUp className="h-5 w-5 text-green-500" />
                <p className="text-sm text-green-500">+10%</p>
              </div>
            </div>

            <div className="text-center">
              <p className="text-sm text-gray-800">Total Value</p>
              <p className="text-2xl font-bold">
                ₹{Number(totalValue).toFixed(2)}
              </p>
              <div className="flex items-center gap-2 justify-center">
                <TrendingUp className="h-5 w-5 text-green-500" />
                <p className="text-sm text-green-500">+10%</p>
              </div>
            </div>

            <div className="text-center">
              <p className="text-sm text-gray-800">Low Stock</p>
              <p className="text-2xl font-bold">{lowStockPercentage}</p>
              <div className="flex items-center gap-2 justify-center">
                <TrendingUp className="h-5 w-5 text-green-500" />
                <p className="text-sm text-green-500">+10%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Weekly stock */}
        <WeeklyStockGraph data={weeklyData} />

        {/* Stock Levels */}
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">
            Stock Levels
          </h2>
          <div className="space-y-3">
            {recentProducts.map((product, key) => {
              const stockLevel =
                product.quantity === 0
                  ? 0
                  : product.quantity <= (product.lowStockAt || 5)
                    ? 1
                    : 2;

              const bgColors = ["bg-red-500", "bg-yellow-500", "bg-green-500"];

              const textColors = [
                "text-red-500",
                "text-yellow-500",
                "text-green-500",
              ];
              return (
                <div
                  key={key}
                  className="flex items-center justify-between rounded-lg bg-gray-50 p-3"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`${bgColors[stockLevel]} w-3 h-3 rounded-full`}
                    />
                    <p className="text-sm text-gray-800">{product.name}</p>
                  </div>

                  <p
                    className={`${textColors[stockLevel]} text-sm text-gray-500`}
                  >
                    {product.quantity} units
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Efficiency */}
        <StockEfficiencyChart data={stockEfficiencyData} />
      </div>
    </>
  );
}
