'use client'
import { WorkerType } from '@/types/workers'
import Image from 'next/image'
import { useState, useEffect, useMemo } from 'react'

export default function WorkersPage() {
  const [workersData, setWorkersData] = useState<WorkerType[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter state
  const [serviceFilter, setServiceFilter] = useState('');
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(10000);

  // Get unique service types
  const serviceTypes = useMemo(() => {
    const types = new Set<string>();
    workersData.forEach(w => {
      if (w.service) types.add(w.service);
    });
    return Array.from(types).sort();
  }, [workersData]);

  const [error, setError] = useState<string | null>(null);
  // Memoize API response to prevent redundant calls
  useEffect(() => {
    let didCancel = false;
    const fetchWorkers = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/workers');
        if (!res.ok) throw new Error('Failed to fetch workers');
        const json = await res.json();
        if (!didCancel) {
          setWorkersData(json.data || []);
        }
      } catch (err: unknown) {
        if (!didCancel) {
          setError('Could not load workers. Please try again later.');
        }
        console.error(err);
      } finally {
        if (!didCancel) setLoading(false);
      }
    };
    fetchWorkers();
    return () => { didCancel = true; };
  }, []);

  // Previous direct import logic (commented as per instructions)
  // useEffect(() => {
  //   const loadData = async () => {
  //     try {
  //       const response = await import('../../workers.json')
  //       setWorkersData(response.default)
  //     } catch (error) {
  //       console.error('Failed to load workers:', error)
  //     } finally {
  //       setLoading(false)
  //     }
  //   }
  //   loadData()
  // }, [])


  // Pagination state
  const ITEMS_PER_PAGE = 9;
  const [page, setPage] = useState(1);

  // Memoize filtered and sorted workers
  const filteredWorkers = useMemo(() => {
    return workersData
      .filter((worker) => worker.pricePerDay > 0)
      .filter((worker) => worker.id !== null)
      .filter((worker) =>
        (!serviceFilter || worker.service === serviceFilter) &&
        worker.pricePerDay >= minPrice &&
        worker.pricePerDay <= maxPrice
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [workersData, serviceFilter, minPrice, maxPrice]);

  const totalPages = Math.ceil(filteredWorkers.length / ITEMS_PER_PAGE);
  const paginatedWorkers = useMemo(() => {
    const start = (page - 1) * ITEMS_PER_PAGE;
    return filteredWorkers.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredWorkers, page]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [serviceFilter, minPrice, maxPrice]);
  useEffect(() => {
  let didCancel = false;
  const fetchWorkers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/workers');
      if (!res.ok) throw new Error('Failed to fetch workers');
      const json = await res.json();
      if (!didCancel) {
        setWorkersData(json.data || []);
      }
    } catch (err: unknown) {
      if (!didCancel) {
        setError('Could not load workers. Please try again later.');
      }
      console.error(err);
    } finally {
      if (!didCancel) setLoading(false);
    }
  };
  fetchWorkers();
  return () => { didCancel = true; };
}, []);


  return (
    <main className="max-w-7xl mx-auto px-4 py-8 bg-gradient-to-b from-gray-950 via-gray-900 to-gray-800 min-h-screen">
      <h1 className="text-4xl font-extrabold mb-10 text-center text-white tracking-tight">Our Workers</h1>

      {/* Filters UI */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-end gap-4 bg-white/80 p-4 rounded-xl shadow">
        <div className="flex flex-col sm:flex-row gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Service Type</label>
            <select
              className="border rounded px-3 py-2 min-w-[140px]"
              value={serviceFilter}
              onChange={e => setServiceFilter(e.target.value)}
            >
              <option value="">All</option>
              {serviceTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Min Price/Day</label>
            <input
              type="number"
              className="border rounded px-3 py-2 w-24"
              value={minPrice}
              min={0}
              onChange={e => setMinPrice(Number(e.target.value))}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Max Price/Day</label>
            <input
              type="number"
              className="border rounded px-3 py-2 w-24"
              value={maxPrice}
              min={0}
              onChange={e => setMaxPrice(Number(e.target.value))}
            />
          </div>
        </div>
      </div>

      <div className="workers-grid">
        {error ? (
          <div className="col-span-full text-center py-10">
            <div className="text-red-600 text-lg font-semibold mb-2">{error}</div>
            <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={() => window.location.reload()}>Retry</button>
          </div>
        ) : loading ? (
          Array.from({ length: ITEMS_PER_PAGE }).map((_, i) => (
            <div
              key={i}
              className="animate-pulse flex flex-col bg-white/80 border border-gray-200 rounded-2xl overflow-hidden shadow-lg"
            >
              <div className="w-full h-48 bg-gray-200" />
              <div className="p-5 flex flex-col flex-1 justify-between">
                <div className="h-6 bg-gray-300 rounded w-2/3 mb-2" />
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-4" />
                <div className="h-5 bg-gray-300 rounded w-1/3" />
              </div>
            </div>
          ))
        ) : (
          paginatedWorkers.map((worker: WorkerType) => (
            <div
              key={worker.id}
              className="flex flex-col bg-white/90 border border-gray-200 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 hover:scale-[1.03] focus-within:ring-2 focus-within:ring-blue-500"
              tabIndex={0}
            >
              <div className="w-full h-48 relative">
                <Image
                  src={worker.image}
                  alt={worker.name}
                  fill
                  className="object-cover"
                  loading="lazy"
                  priority={false}
                />
              </div>
              <div className="p-5 flex flex-col flex-1 justify-between">
                <h2 className="text-lg font-bold text-gray-900 mb-1 truncate">{worker.name}</h2>
                <p className="text-sm text-gray-500 mb-2">{worker.service}</p>
                <div className="mt-auto flex items-center justify-between">
                  <span className="text-base font-semibold text-blue-700">₹{Math.round(worker.pricePerDay * 1.18)} <span className="text-xs text-gray-500">/ day</span></span>
                  <button className="ml-2 px-3 py-1 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 transition">Hire</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination Controls */}
      {!loading && totalPages > 1 && (
        <div className="w-full max-w-3xl mx-auto mt-10 flex justify-center items-center">
          <div className="flex gap-2 overflow-x-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 px-2 py-1 rounded-lg">
            <button
              className="px-3 py-1 rounded bg-gray-200 text-gray-700 font-medium disabled:opacity-50"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Prev
            </button>
            {/* Pagination numbers logic: show max 5 numbers, with ellipsis if needed */}
            {(() => {
              const maxNumbers = 5;
              let start = Math.max(2, page - Math.floor(maxNumbers / 2));
              let end = start + maxNumbers - 1;
              if (end >= totalPages) {
                end = totalPages - 1;
                start = Math.max(2, end - maxNumbers + 1);
              }
              const buttons = [];
              // Always show first page
              buttons.push(
                <button key={1} className={`px-3 py-1 rounded font-medium transition ${page === 1 ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-blue-100'}`} onClick={() => setPage(1)}>
                  1
                </button>
              );
              if (start > 2) {
                buttons.push(<span key="start-ellipsis" className="px-2">...</span>);
              }
              for (let i = start; i <= end; i++) {
                buttons.push(
                  <button key={i} className={`px-3 py-1 rounded font-medium transition ${page === i ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-blue-100'}`} onClick={() => setPage(i)}>
                    {i}
                  </button>
                );
              }
              if (end < totalPages - 1) {
                buttons.push(<span key="end-ellipsis" className="px-2">...</span>);
              }
              // Always show last page
              if (totalPages > 1) {
                buttons.push(
                  <button key={totalPages} className={`px-3 py-1 rounded font-medium transition ${page === totalPages ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-blue-100'}`} onClick={() => setPage(totalPages)}>
                    {totalPages}
                  </button>
                );
              }
              return buttons;
            })()}
            <button
              className="px-3 py-1 rounded bg-gray-200 text-gray-700 font-medium disabled:opacity-50"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
