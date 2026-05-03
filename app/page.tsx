'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';

interface HistoryItem {
  id: number;
  expression: string;
  result: string;
}

export default function Home() {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // URL API Backend Vercel milikmu
  const API_URL = 'https://tutam-sbd-backend.vercel.app/api/history';

  // READ: Fetch data
  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await axios.get(API_URL);
      setHistory(res.data);
    } catch (error) {
      console.error("Error fetching data", error);
    }
  };

  const handleCalculate = async () => {
    try {
      const result = eval(input).toString();
      
      // CREATE: Simpan ke database via Backend
      await axios.post(API_URL, {
        expression: input,
        result: result
      });
      
      setInput(result);
      fetchHistory(); 
    } catch (error) {
      setInput('Error');
    }
  };

  // DELETE: Hapus riwayat
  const clearHistory = async () => {
    try {
      await axios.delete(API_URL);
      fetchHistory();
    } catch (error) {
      console.error("Error clearing history", error);
    }
  };

  return (
    <div className="flex h-screen bg-gray-900 text-white items-center justify-center gap-8">
      {/* Calculator Panel */}
      <div className="bg-gray-800 p-6 rounded-lg w-80 shadow-lg">
        <input 
          type="text" 
          value={input} 
          onChange={(e) => setInput(e.target.value)}
          className="w-full bg-gray-700 text-right text-2xl p-4 rounded mb-4 focus:outline-none"
          placeholder="0"
        />
        <div className="grid grid-cols-4 gap-2">
          {['7','8','9','/','4','5','6','*','1','2','3','-','0','.','+'].map((btn) => (
            <button key={btn} onClick={() => setInput(input + btn)} className="bg-gray-600 p-4 rounded text-xl hover:bg-gray-500 transition-colors">
              {btn}
            </button>
          ))}
          <button onClick={handleCalculate} className="bg-blue-500 p-4 rounded text-xl hover:bg-blue-400 transition-colors">=</button>
          <button onClick={() => setInput('')} className="col-span-4 bg-red-500 p-2 rounded mt-2 hover:bg-red-400 transition-colors">Clear</button>
        </div>
      </div>

      {/* History Panel */}
      <div className="bg-gray-800 p-6 rounded-lg w-80 h-[450px] flex flex-col shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">History</h2>
          <button onClick={clearHistory} className="text-red-400 hover:text-red-300 text-sm">🗑️ Clear All</button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {history.length === 0 ? (
            <p className="text-gray-400 text-sm">Belum ada riwayat.</p>
          ) : (
            history.map((item) => (
              <div key={item.id} className="mb-3 text-right border-b border-gray-700 pb-2">
                <p className="text-gray-400 text-sm">{item.expression} =</p>
                <p className="text-xl font-bold">{item.result}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}