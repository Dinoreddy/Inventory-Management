"use client";

import Link from "next/link";
import { BarChart3, CirclePile, Package, Plus, Settings } from "lucide-react";
import { UserButton } from "@neondatabase/auth/react";
import { usePathname } from "next/navigation";

export default function Sidebar() {
  const currentPath = usePathname();
  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: BarChart3 },
    { name: "Inventory", href: "/inventory", icon: Package },
    { name: "Add Product", href: "/add-product", icon: Plus },
    { name: "Settings", href: "/settings", icon: Settings },
  ];
  return (
    <div className="fixed left-0 top-0 min-h-screen w-64 bg-gray-900 text-white p-6 z-10">
      <div className="flex items-center gap-3 mb-8">
        <CirclePile className="h-6 w-6" />
        <h1 className="text-lg font-semibold">Inventory</h1>
      </div>
      <nav className="flex flex-col gap-2">
        {navigation.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-800 transition-colors ${
              currentPath === item.href ? "bg-gray-800" : ""
            }`}
          >
            <item.icon className="h-5 w-5" />
            <span className="text-sm font-medium">{item.name}</span>
          </Link>
        ))}
      </nav>
      <div className="absolute bottom-0 left-0 w-full border-t-2 border-gray-800 ">
        <UserButton size="default" />
      </div>
    </div>
  );
}
