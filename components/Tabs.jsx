"use client";
import React from "react";

export function OptionsView({ theme, ocUnd, setOcUnd, loadOC, oc, openPad }) {
    return (
        <div className="space-y-3">
            <div className="flex justify-between items-center">
                <select value={ocUnd} onChange={(e) => setOcUnd(e.target.value)} style={{ backgroundColor: theme.bgCard, borderColor: theme.border }} className="text-xs font-bold p-2 rounded-lg border text-white">
                    <option value="NIFTY 50">NIFTY 50</option>
                    <option value="BANKNIFTY">BANKNIFTY</option>
                    <option value="FINNIFTY">FINNIFTY</option>
                    <option value="SENSEX">SENSEX</option>
                </select>
                <button onClick={() => loadOC(ocUnd)} className="text-xs px-3 py-1.5 rounded-lg bg-slate-800">Refresh</button>
            </div>
            <div style={{ backgroundColor: theme.bgCard, borderColor: theme.border }} className="rounded-xl border overflow-hidden text-xs">
                <div className="grid grid-cols-3 bg-slate-900 p-2 font-bold text-slate-400 text-center">
                    <span>CALL</span><span>STRIKE</span><span>PUT</span>
                </div>
                {oc.length === 0 ? (
                    <div className="p-6 text-center text-slate-400">Loading Option Chain...</div>
                ) : (
                    oc.slice(0, 15).map((r) => (
                        <div key={r.strike_price} style={{ borderColor: theme.border }} className="grid grid-cols-3 border-t items-center text-center">
                            <button onClick={() => openPad({ name: `${ocUnd} ${r.strike_price} CE`, symbol: r.call_options?.instrument_key, ltp: r.call_options?.market_data?.ltp || 0 }, "BUY", 75)} className="p-2.5 text-left pl-3">
                                <div className="font-bold text-emerald-400">₹{r.call_options?.market_data?.ltp || 0}</div>
                                <div className="text-[10px] text-slate-400">OI: {r.call_options?.market_data?.oi || 0}</div>
                            </button>
                            <div className="py-2.5 font-bold bg-slate-900/60">{r.strike_price}</div>
                            <button onClick={() => openPad({ name: `${ocUnd} ${r.strike_price} PE`, symbol: r.put_options?.instrument_key, ltp: r.put_options?.market_data?.ltp || 0 }, "BUY", 75)} className="p-2.5 text-right pr-3">
                                <div className="font-bold text-rose-400">₹{r.put_options?.market_data?.ltp || 0}</div>
                                <div className="text-[10px] text-slate-400">OI: {r.put_options?.market_data?.oi || 0}</div>
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export function BookAndAlgoView({ tab, theme, orders, positions, mtm, killAll, syncBook, algo, toggleAlgo, tok, setTok, saveToken }) {
    if (tab === "orders") {
        return (
            <div className="space-y-2">
                <div className="flex justify-between text-xs text-slate-400">
                    <span>ORDERS ({orders.length})</span>
                    <button onClick={syncBook} className="text-violet-400">Sync</button>
                </div>
                {orders.length === 0 ? <div className="text-center py-10 text-xs text-slate-400">No orders today.</div> : orders.map((o) => (
                    <div key={o.order_id} style={{ backgroundColor: theme.bgCard, borderColor: theme.border }} className="p-3 rounded-xl border text-xs flex justify-between items-center">
                        <div>
                            <div className="font-bold">{o.trading_symbol}</div>
                            <div className="text-[10px] text-slate-400">{o.transaction_type} • {o.quantity} • {o.order_type}</div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] uppercase">{o.status}</span>
                    </div>
                ))}
            </div>
        );
    }

    if (tab === "portfolio") {
        return (
            <div className="space-y-3">
                <div style={{ backgroundColor: theme.bgCard, borderColor: theme.border }} className="p-4 rounded-xl border flex justify-between items-center">
                    <div>
                        <div className="text-[11px] text-slate-400">INTRADAY / F&O MTM</div>
                        <div style={{ color: mtm >= 0 ? theme.profit : theme.loss }} className="text-2xl font-extrabold font-mono">
                            {mtm >= 0 ? `+₹${mtm.toFixed(2)}` : `-₹${Math.abs(mtm).toFixed(2)}`}
                        </div>
                    </div>
                    <button onClick={killAll} className="bg-rose-600 text-white text-xs font-extrabold px-3.5 py-2.5 rounded-lg">KILL-SWITCH</button>
                </div>
                {positions.map((p) => (
                    <div key={p.instrument_token} style={{ backgroundColor: theme.bgCard, borderColor: theme.border }} className="p-3 rounded-xl border text-xs flex justify-between items-center">
                        <div>
                            <div className="font-bold">{p.trading_symbol}</div>
                            <div className="text-[10px] text-slate-400">Qty: {p.quantity} • Avg: ₹{p.average_price}</div>
                        </div>
                        <span style={{ color: Number(p.pnl) >= 0 ? theme.profit : theme.loss }} className="font-bold font-mono">₹{Number(p.pnl || 0).toFixed(2)}</span>
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div style={{ backgroundColor: theme.bgCard, borderColor: theme.border }} className="p-4 rounded-xl border flex justify-between items-center">
                <div>
                    <div className="font-bold text-sm">24/7 Auto-Trader & Trailing SL</div>
                    <div className="text-[11px] text-slate-400">RSI Peak Exit + 3:15 PM Square-Off</div>
                </div>
                <button onClick={toggleAlgo} style={{ backgroundColor: algo.running ? theme.loss : theme.profit }} className="px-4 py-2 rounded-lg font-bold text-xs text-white">
                    {algo.running ? "STOP" : "START"}
                </button>
            </div>
            <div style={{ backgroundColor: theme.bgCard, borderColor: theme.border }} className="p-3.5 rounded-xl border space-y-2">
                <div className="text-xs font-bold">Daily Upstox Access Token</div>
                <div className="flex gap-2">
                    <input type="password" placeholder="Paste token..." value={tok} onChange={(e) => setTok(e.target.value)} className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white" />
                    <button onClick={saveToken} style={{ backgroundColor: theme.accent }} className="px-3 py-2 rounded-lg text-xs font-bold text-white">Save</button>
                </div>
            </div>
            <div style={{ backgroundColor: theme.bgCard, borderColor: theme.border }} className="p-3 rounded-xl border">
                <div className="text-xs font-bold mb-2 text-slate-300">Live Engine Logs</div>
                <div className="space-y-1 max-h-52 overflow-y-auto font-mono text-[10px] text-slate-400">
                    {(algo.logs || []).length === 0 ? <div>No logs yet.</div> : algo.logs.map((l, idx) => <div key={idx} className="border-b border-slate-800 pb-1">{l}</div>)}
                </div>
            </div>
        </div>
    );
}
