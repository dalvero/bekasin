// app/components/ui/InfoStatistikCard.tsx
import React from "react";

interface InfoStatistikCardProps {
  title: string;
  value: string | number | undefined | null | React.ReactNode;
  icon: React.ReactNode;
  iconBgColor?: string;
  className?: string;
}

export default function InfoStatistikCard({
  title,
  value,
  icon,
  iconBgColor = "bg-slate-200",
  className = "",
}: InfoStatistikCardProps) {
  return (
    <div
      className={`bg-white p-4 rounded-lg shadow-md flex items-center space-x-3 ${className}`}
    >
      <div className={`p-3 rounded-full ${iconBgColor}`}>{icon}</div>
      <div>
        <p className="text-xs text-gray-500 uppercase tracking-wider">
          {title}
        </p>
        <div className="text-xl font-bold text-gray-800">
          {value !== null && value !== undefined ? value : "-"}
        </div>
      </div>
    </div>
  );
}
