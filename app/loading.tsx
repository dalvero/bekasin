export default function Loading() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 animate-pulse">
      {/* Banner Skeleton */}
      <div className="w-full h-48 sm:h-64 md:h-80 bg-gray-200 rounded-xl mb-6" />

      {/* SearchBar Skeleton */}
      <div className="w-full max-w-[900px] h-10 bg-gray-200 rounded-full mx-auto mb-8" />

      {/* Product Grid Skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {Array.from({ length: 10 }).map((_, idx) => (
          <div
            key={idx}
            className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-xs"
          >
            <div className="w-full aspect-square bg-gray-200" />
            <div className="p-3 space-y-2">
              <div className="h-3.5 bg-gray-200 rounded w-3/4" />
              <div className="h-3 bg-gray-200 rounded w-1/2" />
              <div className="h-4 bg-gray-200 rounded w-2/3 mt-2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
