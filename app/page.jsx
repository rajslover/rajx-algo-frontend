"use client";
import React, { useState, useEffect } from "react";
import { APP_CONFIG } from "../theme.config";
import { OptionsView, BookAndAlgoView, OrderPadModal } from "../components/Tabs";

const h = React.createElement;

const WATCHLIST = {
    Indices: [
        { name: "NIFTY 50", symbol: "NSE_INDEX|Nifty 50", lot: 75 },
        { name: "BANKNIFTY", symbol: "NSE_INDEX|Nifty Bank", lot: 30 },
        { name: "FINNIFTY", symbol: "NSE_INDEX|Nifty Fin Service", lot: 65 },
        { name: "SENSEX", symbol: "BSE_INDEX|SENSEX", lot: 20 },
    ],
    Stocks: [
        { name: "RELIANCE", symbol: "NSE_EQ|INE002A01018", lot: 1 },
        { name: "HDFCBANK", symbol: "NSE_EQ|INE040A01034", lot: 1 },
        { name: "ICICIBANK", symbol: "NSE_EQ|INE090A01021", lot: 1 },
        { name: "INFY", symbol: "NSE_EQ|INE009A01021", lot: 1 },
        { name: "SBIN", symbol: "NSE_EQ|INE062A01020", lot: 1 },
    ],
    MCX: [
        { name: "GOLD (MCX)", symbol: "MCX_FO|GOLD", lot: 1 },
        { name: "SILVER (MCX)", symbol: "MCX_FO|SILVER", lot: 1 },
        { name: "CRUDE OIL", symbol: "MCX_FO|CRUDEOIL", lot: 1 },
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

    const notify = (m) => { setToast(m); setTimeout(() => setToast(""), 3000); };

    const syncLive = async () => {
        try {
            const hRes = await fetch(`${apiBaseUrl}/api/health`);
            setOnline(hRes.ok);
            const syms = [...WATCHLIST.Indices, ...WATCHLIST.Stocks].map((x) => x.symbol).join(",");
            const q = await (await fetch(`${apiBaseUrl}/api/quotes?symbols=${encodeURIComponent(syms)}`)).json();
            if (q.data) setQuotes(q.data);
            const a = await (await fetch(`${apiBaseUrl}/api/algo/status`)).json();
            setAlgo(a);
        } catch { setOnline(false); }
    };

    const syncBook = async () => {
        try {
            const [o, p] = await Promise.all([
                fetch(`${apiBaseUrl}/api/orders`).then((r) => r.json()),
                fetch(`${apiBaseUrl}/api/positions`).then((r) => r.json()),
            ]);
            setOrders(o.data || []);
            setPositions(p.data || []);
        } catch { notify("Sync error"); }
    };

    const loadOC = async (u = ocUnd) => {
        try {
            const r = await (await fetch(`${apiBaseUrl}/api/option-chain?underlying=${encodeURIComponent(u)}`)).json();
            if (r.data) setOc(r.data);
        } catch { notify("OC load error"); }
    };

    useEffect(() => { syncLive(); const id = setInterval(syncLive, 5000); return () => clearInterval(id); }, []);
    useEffect(() => {
        if (tab === "options") loadOC(ocUnd);
        if (tab === "orders" || tab === "portfolio") syncBook();
    }, [tab, ocUnd]);

    const openPad = (item, s = "BUY", q = 1) => {
        const ltp = item.ltp || quotes[item.symbol]?.last_price || 0;
        setPad({ ...item, ltp }); setSide(s); setQty(q); setPrice(ltp);
    };

    const sendOrder = async () => {
        if (!pad) return;
        try {
            const res = await fetch(`${apiBaseUrl}/api/order/place`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ instrument_token: pad.symbol, symbol: pad.name, quantity: Number(qty), transaction_type: side, order_type: otype, product: prod, price: otype === "LIMIT" ? Number(price) : 0 }),
            });
            const d = await res.json();
            if (!res.ok) throw new Error(d.detail || "Order failed");
            notify(`Placed: ${side} ${pad.name}`); setPad(null); syncBook();
        } catch (e) { notify(`Error: ${e.message}`); }
    };

    const toggleAlgo = async () => {
        try {
            const d = await (await fetch(`${apiBaseUrl}/api/algo/control`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ running: !algo.running }) })).json();
            setAlgo((p) => ({ ...p, running: d.running }));
            notify(d.running ? "RAJX_ALGO STARTED" : "RAJX_ALGO STOPPED");
        } catch { notify("Algo toggle failed"); }
    };

    const killAll = async () => {
        try { await fetch(`${apiBaseUrl}/api/kill-switch`, { method: "POST" }); notify("KILL-SWITCH EXECUTED!"); syncBook(); }
        catch { notify("Kill-Switch error"); }
    };

    const saveToken = async () => {
        if (!tok.trim()) return;
        try {
            await fetch(`${apiBaseUrl}/api/auth`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: tok.trim() }) });
            setTok(""); notify("Token Saved!"); syncLive();
        } catch { notify("Token save failed"); }
    };

    const mtm = positions.reduce((s, p) => s + Number(p.pnl || 0), 0);
    const navTabs = [
        { id: "watchlist", l: "Watchlist" },
        { id: "options", l: "Options" },
        { id: "orders", l: "Orders" },
        { id: "portfolio", l: "Portfolio" },
        { id: "algo", l: "RAJX Algo" },
    ];

    return h("div", {
        style: { backgroundColor: theme.bgPrimary, color: theme.textPrimary },
        className: "min-h-screen max-w-md mx-auto flex flex-col justify-between select-none"
    },
        h("header", {
            style: { backgroundColor: theme.bgCard, borderColor: theme.border },
            className: "p-3 border-b sticky top-0 z-20"
        },
            h("div", { className: "flex justify-between items-center mb-2" },
                h("div", { className: "flex items-center gap-2" },
                    h("div", { style: { backgroundColor: theme.accent }, className: "w-7 h-7 rounded-lg flex items-center justify-center font-bold text-white text-sm" }, "R"),
                    h("span", { className: "font-extrabold text-base" }, appName)
                ),
                h("span", {
                    className: `text-[10px] px-2 py-0.5 rounded-full font-semibold border ${online ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" : "bg-rose-500/10 text-rose-400 border-rose-500/30"}`
                }, online ? "● PROXY LIVE" : "● OFFLINE")
            ),
            h("div", { className: "grid grid-cols-2 gap-2 text-xs" },
                WATCHLIST.Indices.slice(0, 2).map((i) => {
                    const q = quotes[i.symbol] || {};
                    return h("div", {
                        key: i.symbol,
                        style: { backgroundColor: theme.bgPrimary },
                        className: "p-2 rounded-lg flex justify-between"
                    },
                        h("span", { className: "font-semibold text-[11px]" }, i.name),
                        h("span", {
                            style: { color: (q.net_change || 0) >= 0 ? theme.profit : theme.loss },
                            className: "font-mono font-bold"
                        }, q.last_price ? q.last_price.toFixed(1) : "--")
                    );
                })
            )
        ),
        h("main", { className: "flex-1 overflow-y-auto p-3 pb-24" },
            tab === "watchlist" && h("div", { className: "space-y-3" },
                h("div", { className: "flex gap-2" },
                    Object.keys(WATCHLIST).map((s) => h("button", {
                        key: s,
                        onClick: () => setSeg(s),
                        style: { backgroundColor: seg === s ? theme.accent : theme.bgCard, borderColor: theme.border },
                        className: "px-3 py-1.5 rounded-lg text-xs font-semibold border"
                    }, s))
                ),
                h("div", { className: "space-y-2" },
                    WATCHLIST[seg].map((item) => {
                        const q = quotes[item.symbol] || {};
                        const chg = q.net_change || 0;
                        return h("div", {
                            key: item.symbol,
                            onClick: () => openPad(item, "BUY", item.lot),
                            style: { backgroundColor: theme.bgCard, borderColor: theme.border },
                            className: "p-3.5 rounded-xl border flex justify-between items-center cursor-pointer"
                        },
                            h("div", null,
                                h("div", { className: "font-bold text-sm" }, item.name),
                                h("div", { className: "text-[10px] text-slate-400" }, item.symbol)
                            ),
                            h("div", { className: "text-right" },
                                h("div", {
                                    style: { color: chg >= 0 ? theme.profit : theme.loss },
                                    className: "font-bold font-mono text-sm"
                                }, q.last_price ? `₹${q.last_price.toFixed(2)}` : "Loading..."),
                                h("div", { className: "text-[10px] text-slate-400" }, chg >= 0 ? `+${chg.toFixed(2)}` : chg.toFixed(2))
                            )
                        );
                    })
                )
            ),
