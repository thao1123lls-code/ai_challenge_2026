'use client';
import { useState } from 'react';

type SearchResultItem = {
  videoTitle: string;
  timestamp: number;
  similarity?: number;
};


export default function SearchDashboard() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ searchQuery: query }),
      });
      const data = await res.json();
      if (data.success) {
        setResults(data.data);
      }
    } catch (error) {
      console.error('Lỗi tìm kiếm:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <div className="max-w-4xl mx-auto mb-10">
        <h1 className="text-3xl font-bold mb-4 text-center text-blue-400">
          AI Multimedia Search Engine
        </h1>
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Mô tả phân cảnh cần tìm (vd: người đàn ông mặc áo đỏ)..."
            className="flex-1 p-3 rounded-lg bg-gray-800 border border-gray-700 focus:outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="bg-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            {isLoading ? 'Đang tìm...' : 'Tìm kiếm'}
          </button>
        </form>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {results.map((item, index) => (
          <div
            key={index}
            className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700 hover:border-blue-500 cursor-pointer group"
          >
            <div className="h-32 bg-gray-700 flex items-center justify-center group-hover:opacity-80 transition">
              <span className="text-gray-400 text-sm">Image Thumbnail</span>
            </div>

            <div className="p-2">
              <p className="text-xs text-gray-300 truncate">{item.videoTitle}</p>
              <div className="flex justify-between items-center mt-1">
                <span className="text-xs font-mono text-blue-400">{item.timestamp}s</span>
                <span className="text-[10px] bg-green-900 text-green-300 px-1 rounded">
                  {item.similarity != null ? (item.similarity * 100).toFixed(1) : 0}%
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

