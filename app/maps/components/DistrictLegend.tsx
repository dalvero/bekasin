import React from "react";
import { getDistrictColor } from "@/app/maps/utils/mapUtils";

interface DistrictLegendProps {
  districts: string[];
}

export const DistrictLegend: React.FC<DistrictLegendProps> = ({
  districts,
}) => {
  return (
    <div className="h-[36vh] lg:h-[calc(100vh-225px)] min-h-[380px] w-full rounded-xl bg-white shadow-md border border-gray-100 p-3.5 flex flex-col">
      <h4 className="font-semibold text-sm text-gray-800 mb-2.5 flex-shrink-0">
        Daftar Kecamatan :
      </h4>
      <div className="space-y-1.5 flex-1 overflow-y-auto pr-1">
        {[...districts].sort().map((name) => {
          const colors = getDistrictColor(name);
          return (
            <div key={name} className="flex items-center gap-2">
              <div
                className="flex-shrink-0"
                style={{
                  background: colors.fillColor,
                  width: "10px",
                  height: "10px",
                  borderRadius: "2px",
                }}
              />
              <span className="text-xs text-gray-700">{name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
