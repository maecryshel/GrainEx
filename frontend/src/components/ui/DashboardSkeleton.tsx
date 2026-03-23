import React from 'react';

const Bone: React.FC<{ w?: string; h?: string; rounded?: string; className?: string }> = ({
  w = 'w-full', h = 'h-4', rounded = 'rounded-lg', className = '',
}) => (
  <div className={`${w} ${h} ${rounded} ${className} bg-[#e8e8d4] relative overflow-hidden`}>
    <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.6s_infinite]"
      style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.7) 50%, transparent 100%)' }} />
  </div>
);

export const DashboardSkeleton: React.FC = () => (
  <div className="animate-fade-in">
    {/* Header */}
    <div className="px-4 lg:px-8 py-5 border-b border-[#e8e8d4] flex items-center justify-between">
      <div className="space-y-2">
        <Bone w="w-52" h="h-7" rounded="rounded-xl" />
        <Bone w="w-72" h="h-4" rounded="rounded-lg" />
      </div>
      <Bone w="w-8" h="h-8" rounded="rounded-xl" />
    </div>

    <div className="px-4 lg:px-8 py-6 space-y-6">

      {/* Stat cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 lg:gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-[#e8e8d4] p-4 lg:p-5 space-y-3">
            <div className="flex items-start justify-between">
              <Bone w="w-24" h="h-3" />
              <Bone w="w-8" h="h-8" rounded="rounded-xl" />
            </div>
            <Bone w="w-32" h="h-8" rounded="rounded-xl" />
            <Bone w="w-20" h="h-3" />
          </div>
        ))}
      </div>

      {/* Chart + movers */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-6">
        {/* Chart card */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-[#e8e8d4] p-4 lg:p-6">
          <div className="flex items-start justify-between mb-6">
            <div className="space-y-2">
              <Bone w="w-36" h="h-5" rounded="rounded-lg" />
              <Bone w="w-24" h="h-8" rounded="rounded-xl" />
            </div>
            <Bone w="w-20" h="h-6" rounded="rounded-xl" />
          </div>
          {/* Time filter buttons */}
          <div className="flex gap-2 mb-4">
            {[...Array(5)].map((_, i) => (
              <Bone key={i} w="w-10" h="h-7" rounded="rounded-lg" />
            ))}
          </div>
          {/* Chart area */}
          <Bone w="w-full" h="h-52" rounded="rounded-2xl" />
        </div>

        {/* Market movers */}
        <div className="bg-white rounded-2xl border border-[#e8e8d4] p-4 lg:p-5">
          <Bone w="w-32" h="h-5" rounded="rounded-lg" className="mb-5" />
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Bone w="w-8" h="h-8" rounded="rounded-xl" className="shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <Bone w="w-16" h="h-3" />
                  <Bone w="w-24" h="h-2.5" />
                </div>
                <div className="text-right space-y-1.5">
                  <Bone w="w-16" h="h-3" />
                  <Bone w="w-12" h="h-2.5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* All markets grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <Bone w="w-28" h="h-5" rounded="rounded-lg" />
          <Bone w="w-16" h="h-4" rounded="rounded-lg" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 lg:gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-[#e8e8d4] p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Bone w="w-8" h="h-8" rounded="rounded-xl" className="shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <Bone w="w-16" h="h-3.5" />
                  <Bone w="w-12" h="h-3" />
                </div>
                <Bone w="w-14" h="h-5" rounded="rounded-full" />
              </div>
              <Bone w="w-full" h="h-12" rounded="rounded-xl" />
              <Bone w="w-24" h="h-5" rounded="rounded-xl" />
            </div>
          ))}
        </div>
      </div>

    </div>
  </div>
);