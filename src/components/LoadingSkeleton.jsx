import React from 'react';

export default function LoadingSkeleton({ count = 6 }) {
  return (
    <div
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      aria-busy="true"
      aria-label="Loading events"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden animate-pulse shadow-sm"
        >
          {/* Image Placeholder */}
          <div className="h-48 w-full bg-slate-100 relative p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="h-6 w-20 rounded-full bg-slate-200/80" />
              <div className="h-6 w-24 rounded-full bg-slate-200/80" />
            </div>
            <div className="h-5 w-24 rounded-full bg-slate-200/80" />
          </div>

          {/* Content Placeholder */}
          <div className="p-5 space-y-4">
            <div className="space-y-2">
              <div className="h-5 w-4/5 rounded-lg bg-slate-200" />
              <div className="h-4 w-3/5 rounded-lg bg-slate-100" />
            </div>

            <div className="space-y-2">
              <div className="flex gap-4">
                <div className="h-3.5 w-24 rounded bg-slate-100" />
                <div className="h-3.5 w-20 rounded bg-slate-100" />
              </div>
              <div className="h-3.5 w-3/4 rounded bg-slate-100" />
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between">
                <div className="h-3 w-16 rounded bg-slate-100" />
                <div className="h-3 w-20 rounded bg-slate-100" />
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-100" />
            </div>

            <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between">
              <div className="space-y-1.5">
                <div className="h-3 w-16 rounded bg-slate-100" />
                <div className="h-6 w-14 rounded bg-slate-200" />
              </div>
              <div className="h-10 w-28 rounded-xl bg-slate-200" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
