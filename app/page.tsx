'use client';
import { FormEvent, useState, useMemo } from 'react';
import type { SearchResultItem } from './api/search/route';

const SearchIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);
const ThumbsUpIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 10v12" /><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2h0a3.13 3.13 0 0 1 3 3.88Z" />
  </svg>
);
const ThumbsDownIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 14V2" /><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22h0a3.13 3.13 0 0 1-3-3.88Z" />
  </svg>
);

function formatPercent(similarity?: number) {
  const v = similarity ?? 0;
  return `${(v * 100).toFixed(1)}%`;
}

export default function SearchDashboard() {
  const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string>('');
  const [hasSearched, setHasSearched] = useState(false);
  const [query, setQuery] = useState('');

  const canSearch = useMemo(() => query.trim().length > 0 && !isSearching, [query, isSearching]);

  const handleSearch = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSearch) return;

    setHasSearched(true);
    setIsSearching(true);
    setSearchError('');
    setSearchResults([]);

    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ searchQuery: query }),
      });

      const data = await res.json();
      if (data.success) {
        setSearchResults(data.data ?? []);
      } else {
        setSearchError(data.error || 'An unknown error occurred during search.');
      }
    } catch (error) {
      console.error('Search failed:', error);
      setSearchError('Failed to connect to the search service.');
    } finally {
      setIsSearching(false);
    }
  };

  const renderContent = () => {
    if (isSearching) {
      return (
        <div className="flex flex-col items-center justify-center text-center">
          <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-12 w-12 mb-4 animate-spin"></div>
          <h2 className="text-xl font-semibold text-white">Searching database...</h2>
          <p className="w-2/3 text-gray-400">
            Converting your query to a vector embedding and searching the multimedia database. This may take a moment.
          </p>
        </div>
      );
    }

    if (searchError) {
      return <div className="text-center text-red-400">{searchError}</div>;
    }
    
    if (searchResults.length > 0) {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {searchResults.map((item) => {
            const frameFilename = `${Math.floor(item.frame.timestamp)}.jpg`;
            const imageUrl = `/frames/${item.frame.videoId}/${frameFilename}`;
            
            return (
              <div key={item.frame.id} className="group flex flex-col rounded-xl border border-white/10 bg-white/5 transition-all hover:border-blue-500/50 hover:bg-white/10">
                <img src={imageUrl} alt={`Frame from ${item.frame.video.title}`} className="rounded-t-xl object-cover h-32 w-full" onError={(e) => (e.currentTarget.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAMLCwgAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==')} />
                <div className="p-3 flex-grow flex flex-col">
                  <p className="text-xs text-white/60 truncate" title={item.frame.video.title}>{item.frame.video.title}</p>
                  <p className="text-sm font-semibold text-white/90">Time: {item.frame.timestamp.toFixed(2)}s</p>
                  
                  {item.frame.objects.length > 0 && (
                    <div className="mt-2 border-t border-white/10 pt-2">
                       <h4 className="text-xs font-bold text-white/80 mb-1">Detected Objects:</h4>
                       <div className="flex flex-wrap gap-1.5">
                        {item.frame.objects.slice(0, 3).map(obj => (
                          <span key={obj.id} className="text-[10px] bg-cyan-900/50 text-cyan-200 px-1.5 py-0.5 rounded-md ring-1 ring-cyan-400/20">{obj.label}</span>
                        ))}
                       </div>
                    </div>
                  )}

                  <div className="flex-grow" />

                  <div className="mt-3 flex justify-between items-center">
                    <div className="flex gap-1">
                      <button className="p-1 rounded-md hover:bg-white/10 text-white/50 hover:text-white"><ThumbsUpIcon className="h-4 w-4" /></button>
                      <button className="p-1 rounded-md hover:bg-white/10 text-white/50 hover:text-white"><ThumbsDownIcon className="h-4 w-4" /></button>
                    </div>
                    <span className="rounded-lg bg-green-500/10 px-2 py-1 text-xs font-semibold text-green-200 ring-1 ring-green-300/20">
                      {formatPercent(item.similarity)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      );
    }
    
    if (hasSearched) {
      return <div className="text-center text-white/60">No results found.</div>;
    }

    return <div className="text-center text-white/60">Enter a query to search the multimedia database.</div>;
  };

  return (
    <div className="grid grid-cols-1 min-h-screen font-sans">
      <main className="p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">Multimedia Search</h1>
            <p className="mt-2 text-sm text-white/70">Find scenes, objects, and moments in the video archive.</p>
          </div>
          
          <form onSubmit={handleSearch} className="flex gap-3 w-full max-w-2xl mx-auto mb-8">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Describe a scene to search for..."
              className="flex-1 w-full rounded-xl bg-white/5 px-4 py-3 text-white placeholder:text-white/40 outline-none ring-1 ring-white/10 focus:ring-2 focus:ring-blue-500/60"
            />
            <button
              type="submit"
              disabled={!canSearch}
              className="shrink-0 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 flex items-center gap-2"
            >
              <SearchIcon className="h-5 w-5" />
              <span>{isSearching ? 'Searching...' : 'Search'}</span>
            </button>
          </form>

          {renderContent()}
        </div>
      </main>
    </div>
  );
}
