// app/components/legal/LegalSidebarNav.tsx
"use client";

import Link from "next/link";
import React from "react";

interface ScrollSpyNavItem {
  id: string;
  title: string;
}

interface LegalSidebarNavProps {
  navItems?: ScrollSpyNavItem[];
  activeSection?: string;
}

const LegalSidebarNav: React.FC<LegalSidebarNavProps> = ({
  navItems = [],
  activeSection = "",
}) => {
  return (
    <aside className="lg:w-72 lg:sticky top-24 self-start bg-white p-6 rounded-xl shadow-lg border border-gray-200 mb-8 lg:mb-0">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        Navigasi Cepat
      </h3>
      {navItems && navItems.length > 0 ? (
        <nav className="space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.id}
              href={`#${item.id}`}
              className={`flex items-center px-10 py-4 rounded-md text-sm font-medium transition-colors duration-150
                ${
                  activeSection === item.id
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
            >
              {item.title}
            </Link>
          ))}
        </nav>
      ) : (
        <p className="text-sm text-gray-500">Tidak ada item navigasi.</p>
      )}
    </aside>
  );
};

export default LegalSidebarNav;
