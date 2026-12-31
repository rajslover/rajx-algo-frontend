"use client";
import React, { useState, useEffect } from "react";
import { APP_CONFIG } from "../theme.config";

const WATCHLIST = {
    Indices: [
        { name: "NIFTY 50", symbol: "NSE_INDEX|Nifty 50", lot: 75 },
        { name: "BANKNIFTY", symbol: "NSE_INDEX|Nifty Bank", lot: 30 },
        { name: "FINNIFTY", symbol: "NSE_INDEX|Nifty Fin Service", lot: 65 },
        { name: "MIDCPNIFTY", symbol: "NSE_INDEX|NIFTY MID SELECT", lot: 120 },
        { name: "SENSEX", symbol: "BSE_INDEX|SENSEX", lot: 20 },
    ],
    Stocks: [
        { name: "RELIANCE", symbol: "NSE_EQ|INE002A01018", lot: 1 },
        { name: "HDFCBANK", symbol: "NSE_EQ|INE040A01034", lot: 1 },
        { name: "ICICIBANK", symbol: "NSE_EQ|INE090A01021", lot: 1 },
        { name: "INFY", symbol: "NSE_EQ|INE009A01021", lot: 1 },
        { name: "SBIN", symbol: "NSE_EQ|INE062A01020", lot: 1 },
        { name: "TATAMOTORS", symbol: "NSE_EQ|INE155A01022", lot: 1 },
    ],
    MCX: [
        { name: "GOLD (MCX)", symbol: "MCX_FO|GOLD", lot: 1 },
        { name: "SILVER (MCX)", symbol: "MCX_FO|SILVER", lot: 1 },
        { name: "CRUDE OIL", symbol: "MCX_FO|CRUDEOIL", lot: 1 },
        { name: "NATURAL GAS", symbol: "MCX_FO|NATURALGAS", lot: 1 },
    ],
};

export default function RajxAlgoApp() {
    const { theme, appName, apiBaseUrl } = APP_CONFIG;
    const [tab, setTab] = useState("watchlist");
    const [seg, setSeg] = useState("Indices");
    const [quotes, setQuotes] = useState({});
    const [oc, setOc] = useState([]);
    const [ocUnd, setOcUnd] = useState("NIFTY 50");
    const [orders, setOrders] = useState([]);
    const [positions, setPositions] = useState([]);
    const [algo, setAlgo] = useState({ running: false, logs: [] });
    const [tok, setTok] = useState("");
    const [online, setOnline] = useState(false);

    const [pad, setPad] = useState(null);
    const [side, setSide] = useState("BUY");
    const [otype, setOtype] = useState("MARKET");
    const [prod, setProd] = useState("I");
    const [qty, setQty] = useState(75);
    const [price, setPrice] = useState(0);
    const [toast, setToast] = useState("");

    const notify = (m) => {
        setToast(m);
        setTimeout(() => setToast(""), 3000);
    };

    const syncLive = async () => {
        try {
            const h = await fetch(`${apiBaseUrl}/api/health`);
            setOnline(h.ok);
            const syms = [...WATCHLIST.Indices, ...WATCHLIST.Stocks].map((x) => x.symbol).join(",");
            const q = await (await fetch(`${apiBaseUrl}/api/quotes?symbols=${encodeURIComponent(syms)}`)).json();
            if (q.data) setQuotes(q.data);
            const a = await (await fetch(`${apiBaseUrl}/api/algo/status`)).json();
            setAlgo(a);
        } catch {
            setOnline(false);
        }
    };

    const syncBook = async () => {
        try {
            const [o, p] = await Promise.all([
                fetch(`${apiBaseUrl}/api/orders`).then((r) => r.json()),
                fetch(`${apiBaseUrl}/api/positions`).then((r) => r.json()),
            ]);
            setOrders(o.data || []);
            setPositions(p.data || []);
        } catch {
            notify("Sync error");
        }
    };

    const loadOC = async (u = ocUnd) => {
        try {
            const r = await (await fetch(`${apiBaseUrl}/api/option-chain?underlying=${encodeURIComponent(u)}`)).json();
            if (r.data) setOc(r.data);
        } catch {
            notify("OC load error");
        }
    };

    useEffect(() => {
        syncLive();
        const id = setInterval(syncLive, 5000);
        return () => clearInterval(id);
    }, []);

    useEffect(() => {
        if (tab === "options") loadOC(ocUnd);
        if (tab === "orders" || tab === "portfolio") syncBook();
    }, [tab, ocUnd]);

    const openPad = (item, s = "BUY", q = 1) => {
        const ltp = item.ltp || quotes[item.symbol]?.last_price || 0;
        setPad({ ...item, ltp });
        setSide(s);
        setQty(q);
        setPrice(ltp);
    };

    const sendOrder = async () => {
        if (!pad) return;
        try {
            const res = await fetch(`${apiBaseUrl}/api/order/place`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    instrument_token: pad.symbol,
                    symbol: pad.name,
                    quantity: Number(qty),
                    transaction_type: side,
                    order_type: otype,
                    product: prod,
                    price: otype === "LIMIT" ? Number(price) : 0,
                }),
            });
            const d = await res.json();
            if (!res.ok) throw new Error(d.detail || "Order failed");
            notify(`Placed: ${side} ${pad.name}`);
            setPad(null);
            syncBook();
        } catch (e) {
            notify(`Error: ${e.message}`);
        }
    };

    const toggleAlgo = async () => {
        try {
            const res = await fetch(`${apiBaseUrl}/api/algo/control`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ running: !algo.running }),
            });
            const d = await res.json();
            setAlgo((p) => ({ ...p, running: d.running }));
            notify(d.running ? "RAJX_ALGO STARTED" : "RAJX_ALGO STOPPED");
        } catch {
            notify("Algo toggle failed");
        }
    };

    const killAll = async () => {
        try {
            await fetch(`${apiBaseUrl}/api/kill-switch`, { method: "POST" });
            notify("KILL-SWITCH EXECUTED!");
            syncBook();
        } catch {
            notify("Kill-Switch error");
        }
    };

    const saveToken = async () => {
        if (!tok.trim()) return;
        try {
            await fetch(`${apiBaseUrl}/api/auth`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token: tok.trim() }),
            });
            setTok("");
            notify("Token Saved!");
            syncLive();
        } catch {
            notify("Token save failed");
        }
    };

    const mtm = positions.reduce((s, p) => s + Number(p.pnl || 0), 0);

    return (
        <div style={{ backgroundColor: theme.bgPrimary, color: theme.textPrimary }} className="min-h-screen max-w-md mx-auto flex flex-col justify-between select-none">
            <header style={{ backgroundColor: theme.bgCard, borderColor: theme.border }} className="p-3 border-b sticky top-0 z-20">
                <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                        <div style={{ backgroundColor: theme.accent }} className="w-7 h-7 rounded-lg flex items-center justify-center font-bold text-white text-sm">R</div>
                        <span className="font-extrabold text-base">{appName}</span>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${online ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" : "bg-rose-500/10 text-rose-400 border-rose-500/30"}`}>
                        {online ? "● PROXY LIVE" : "● OFFLINE"}
                    </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                    {WATCHLIST.Indices.slice(0, 2).map((i) => {
                        const q = quotes[i.symbol] || {};
                        const chg = q.net_change || 0;
                        return (
                            <div key={i.symbol} style={{ backgroundColor: theme.bgPrimary }} className="p-2 rounded-lg flex justify-between">
                                <span className="font-semibold text-[11px]">{i.name}</span>
                                <span style={{ color: chg >= 0 ? theme.profit : theme.loss }} className="font-mono font-bold">
                                    {q.last_price ? q.last_price.toFixed(1) : "--"}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </header>

            <main className="flex-1 overflow-y-auto p-3 pb-24">
                {tab === "watchlist" && (
                    <div className="space-y-3">
                        <div className="flex gap-2">
                            {Object.keys(WATCHLIST).map((s) => (
                                <button key={s} onClick={() => setSeg(s)} style={{ backgroundColor: seg === s ? theme.accent : theme.bgCard, borderColor: theme.border }} className="px-3 py-1.5 rounded-lg text-xs font-semibold border">
                                    {s}
                                </button>
                            ))}
                        </div>
                        <div className="space-y-2">
                            {WATCHLIST[seg].map((item) => {
                                const q = quotes[item.symbol] || {};
                                const ltp = q.last_price || 0;
                                const chg = q.net_change || 0;
                                return (
                                    <div key={item.symbol} onClick={() => openPad(item, "BUY", item.lot)} style={{ backgroundColor: theme.bgCard, borderColor: theme.border }} className="p-3.5 rounded-xl border flex justify-between items-center cursor-pointer">
                                        <div>
                                            <div className="font-bold text-sm">{item.name}</div>
                                            <div className="text-[10px] text-slate-400">{item.symbol}</div>
                                        </div>
                                        <div className="text-right">
