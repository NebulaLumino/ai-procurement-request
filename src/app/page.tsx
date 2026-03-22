"use client";

import { useState } from "react";

const CATEGORIES = ["Software / SaaS", "Hardware / Equipment", "Office Supplies", "Professional Services", "Travel & Events", "Marketing", "Cloud Infrastructure", "Other"];
const BUDGET_CODES = ["General Operating", "Engineering", "Marketing", "Sales", "Operations", "HR / People Ops", "Product", "Finance"];

function renderMarkdown(text: string) {
  return text.split("\n").map((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("### ")) return <h3 key={i} className="text-lg font-bold text-white mt-6 mb-2">{trimmed.replace("### ","")}</h3>;
    if (trimmed.startsWith("## ")) return <h2 key={i} className="text-xl font-bold text-amber-300 mt-7 mb-3">{trimmed.replace("## ","")}</h2>;
    if (trimmed.startsWith("- ") || trimmed.startsWith("☐ ")) return <li key={i} className="text-slate-300 text-sm ml-4 mb-1 list-disc">{trimmed}</li>;
    if (/^\|.+\|$/.test(trimmed)) return <div key={i} className="text-slate-300 text-xs font-mono overflow-x-auto my-0.5">{trimmed}</div>;
    if (trimmed === "") return <div key={i} className="h-2" />;
    return <p key={i} className="text-slate-300 text-sm leading-relaxed mb-1">{trimmed}</p>;
  });
}

export default function Home() {
  const [itemName, setItemName] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [quantity, setQuantity] = useState("1");
  const [estimatedCost, setEstimatedCost] = useState("");
  const [vendor, setVendor] = useState("");
  const [justification, setJustification] = useState("");
  const [budgetCode, setBudgetCode] = useState(BUDGET_CODES[0]);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const generate = async () => {
    if (!itemName.trim()) { setError("Item name is required."); return; }
    setLoading(true); setError(""); setResult(""); setDone(false);
    try {
      const res = await fetch("/api/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemName, category, quantity, estimatedCost, vendor, justification, budgetCode }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Generation failed."); return; }
      setResult(data.result); setDone(true);
    } catch { setError("Failed to connect."); }
    finally { setLoading(false); }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950">
      <header className="border-b border-white/10 sticky top-0 z-10 bg-slate-950/80 backdrop-blur">
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center gap-3">
          <span className="text-3xl">🛒</span>
          <div>
            <h1 className="text-xl font-bold text-white">AI Procurement Request Generator</h1>
            <p className="text-xs text-slate-400">Vendor comparison · Budget analysis · DeepSeek</p>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Purchase Details</h2>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Item Name</label>
            <input value={itemName} onChange={e => setItemName(e.target.value)}
              placeholder="e.g., Figma Enterprise License (10 seats)"
              className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 placeholder-slate-500" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)}
                className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Quantity</label>
              <input type="number" min="1" value={quantity} onChange={e => setQuantity(e.target.value)}
                className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Estimated Cost ($)</label>
              <input value={estimatedCost} onChange={e => setEstimatedCost(e.target.value)}
                placeholder="e.g., 15000"
                className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 placeholder-slate-500" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Budget Code</label>
              <select value={budgetCode} onChange={e => setBudgetCode(e.target.value)}
                className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
                {BUDGET_CODES.map(b => <option key={b}>{b}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Vendor <span className="text-slate-500">(optional — we compare 3)</span></label>
            <input value={vendor} onChange={e => setVendor(e.target.value)}
              placeholder="Preferred vendor or leave blank for comparison"
              className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 placeholder-slate-500" />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Business Justification</label>
            <textarea value={justification} onChange={e => setJustification(e.target.value)} rows={2}
              placeholder="Why is this purchase necessary? What problem does it solve?"
              className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 placeholder-slate-500 resize-none" />
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button onClick={generate} disabled={loading}
            className="w-full bg-amber-600 hover:bg-amber-500 disabled:bg-amber-800 text-white font-semibold py-3 rounded-xl transition-colors text-sm">
            {loading ? "⚙️ Generating Request..." : "🛒 Generate Procurement Request"}
          </button>
        </div>

        {done && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Generated Procurement Request</h2>
              <button onClick={() => navigator.clipboard.writeText(result)}
                className="text-xs text-amber-400 hover:text-amber-300 border border-amber-500/30 px-3 py-1 rounded-lg transition-colors">📋 Copy</button>
            </div>
            <div className="space-y-1">{renderMarkdown(result)}</div>
          </div>
        )}
      </div>
    </main>
  );
}
