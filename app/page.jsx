"use client";
import React, { useState, useEffect } from "react";
import { APP_CONFIG } from "../theme.config";
import HomeScreen from "../components/HomeScreen";
import MarketScreens from "../components/MarketScreens";

const h = React.createElement;

const SEARCH_POOL = [
    { name: "NIFTY 50", symbol: "NSE_INDEX|Nifty 50", lot: 75 },
    { name: "BANKNIFTY", symbol: "NSE_INDEX|Nifty Bank", lot: 30 },
    { name: "SENSEX", symbol: "BSE_INDEX|SENSEX", lot: 20 },
    { name: "RELIANCE", symbol: "NSE_EQ|INE002A01018", lot: 1 },
    { name: "HDFCBANK", symbol: "NSE_EQ|INE040A01034", lot: 1 },
    { name: "ICICIBANK", symbol: "NSE_EQ|INE090A01021", lot: 1 },
    { name: "TATAMOTORS", symbol: "NSE_EQ|INE155A01022", lot: 1 },
    { name: "SBIN", symbol: "NSE_EQ|INE062A01020", lot: 1 },
    { name: "VEDL", symbol: "NSE_EQ|INE205A01025", lot: 1 },
    { name: "YESBANK", symbol: "NSE_EQ|INE528G01035", lot: 1 },
    { name: "GOLD (MCX)", symbol: "MCX_FO|GOLD", lot: 1 },
    { name: "CRUDE OIL", symbol: "MCX_FO|CRUDEOIL", lot: 1 },
];

export default function RajxAlgoTerminal() {
    const { appName, apiBaseUrl } = APP_CONFIG;
    const [tab, setTab] = useState("home");
    const [quotes, setQuotes] = useState({});
    const [oc, setOc] = useState([]);
    const [ocUnd, setOcUnd] = useState("NIFTY 50");
    const [orders, setOrders] = useState([]);
    const [positions, setPositions] = useState([]);
    const [holdings, setHoldings] = useState([]);
    const [cash, setCash] = useState(0);
    const [algo, setAlgo] = useState({ running: false, logs: [] });
    const [online, setOnline] = useState(false);

    // Search, Profile Drawer & Order Pad States
    const [query, setQuery] = useState("");
    const [drawer, setDrawer] = useState(false);
    const [tok, setTok] = useState("");
    const [pad, setPad] = useState(null);
    const [side, setSide] = useState("BUY");
    const [otype, setOtype] = useState("MARKET");
    const [prod, setProd] = useState("I");
    const [qty, setQty] = useState(75);
    const [price, setPrice] = useState(0);
    const [toast, setToast] = useState("");

    const notify = (m) => { setToast(m); setTimeout(() => setToast(""), 3000); };

    const syncAll = async () => {
        try {
            const hRes = await fetch(`${apiBaseUrl}/api/health`);
            setOnline(hRes.ok);
            const syms = SEARCH_POOL.map((x) => x.symbol).join(",");
            const [qR, aR, fR] = await Promise.all([
                fetch(`${apiBaseUrl}/api/quotes?symbols=${encodeURIComponent(syms)}`).then((r) => r.json()),
                fetch(`${apiBaseUrl}/api/algo/status`).then((r) => r.json()),
                fetch(`${apiBaseUrl}/api/funds`).then((r) => r.json()),
            ]);
            if (qR.data) setQuotes(qR.data);
            if (aR) setAlgo(aR);
            const eqMargin = fR?.data?.equity?.available_margin || 0;
            setCash(eqMargin);
        } catch { setOnline(false); }
    };

    const syncBook = async () => {
        try {
            const [o, p, hd] = await Promise.all([
                fetch(`${apiBaseUrl}/api/orders`).then((r) => r.json()),
                fetch(`${apiBaseUrl}/api/positions`).then((r) => r.json()),
                fetch(`${apiBaseUrl}/api/holdings`).then((r) => r.json()),
            ]);
            setOrders(o.data || []);
            setPositions(p.data || []);
            setHoldings(hd.data || []);
        } catch { notify("Sync error"); }
    };

    const loadOC = async (u = ocUnd) => {
        try {
            const r = await (await fetch(`${apiBaseUrl}/api/option-chain?underlying=${encodeURIComponent(u)}`)).json();
            if (r.data) setOc(r.data);
        } catch { notify("OC error"); }
    };

    useEffect(() => {
        document.body.style.backgroundColor = "#0A0D12";
        document.body.style.margin = "0";
        syncAll();
        syncBook();
        const id = setInterval(syncAll, 6000);
        return () => clearInterval(id);
    }, []);

    useEffect(() => {
        if (tab === "lists") loadOC(ocUnd);
        if (tab === "orders" || tab === "positions" || tab === "holdings") syncBook();
    }, [tab, ocUnd]);

    const openPad = (item, s = "BUY", q = 1) => {
        const ltp = item.ltp || quotes[item.symbol]?.last_price || 0;
        setPad({ ...item, ltp }); setSide(s); setQty(q); setPrice(ltp); setQuery("");
    };

    const sendOrder = async () => {
        if (!pad) return;
        try {
            const res = await fetch(`${apiBaseUrl}/api/order/place`, {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ instrument_token: pad.symbol, symbol: pad.name, quantity: Number(qty), transaction_type: side, order_type: otype, product: prod, price: otype === "LIMIT" ? Number(price) : 0 }),
            });
            const d = await res.json();
            if (!res.ok) throw new Error(d.detail || "Order failed");
            notify(`Order Sent: ${side} ${pad.name}`); setPad(null); syncBook();
        } catch (e) { notify(`Error: ${e.message}`); }
    };

    const toggleAlgo = async () => {
        try {
            const d = await (await fetch(`${apiBaseUrl}/api/algo/control`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ running: !algo.running }) })).json();
            setAlgo((p) => ({ ...p, running: d.running })); notify(d.running ? "ALGO STARTED" : "ALGO STOPPED");
        } catch { notify("Toggle failed"); }
    };

    const killAll = async () => {
        try { await fetch(`${apiBaseUrl}/api/kill-switch`, { method: "POST" }); notify("KILL-SWITCH EXECUTED!"); syncBook(); }
        catch { notify("Kill error"); }
    };

    const saveToken = async () => {
        if (!tok.trim()) return;
        try {
            await fetch(`${apiBaseUrl}/api/auth`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: tok.trim() }) });
            setTok(""); notify("Daily Token Saved!"); syncAll(); syncBook();
        } catch { notify("Token save failed"); }
    };

    const mtm = positions.reduce((s, p) => s + Number(p.pnl || 0), 0);
    const holdPnl = holdings.reduce((s, x) => s + Number(x.pnl || 0), 0);
    const sensexQ = quotes["BSE_INDEX|SENSEX"] || {};
    const niftyQ = quotes["NSE_INDEX|Nifty 50"] || {};
    const searchHits = query.trim() ? SEARCH_POOL.filter((x) => x.name.toLowerCase().includes(query.toLowerCase())) : [];

    const navTabs = [
        ["home", "⌂", "Home"],
        ["lists", "☰", "My Lists"],
        ["orders", "🧾", "Orders"],
        ["positions", "⇅", "Positions"],
        ["holdings", "💼", "Holdings"],
    ];

    return h("div", { style: { backgroundColor: "#0A0D12", color: "#F8FAFC", minHeight: "100vh", maxWidth: "430px", margin: "0 auto", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif", paddingBottom: "76px", position: "relative" } },
        // Top Pinned Indices + Profile & Search Bar (Like Video)
        h("header", { style: { backgroundColor: "#0F131B", borderBottom: "1px solid #1E2738", padding: "10px 14px", position: "sticky", top: 0, zIndex: 20 } },
            h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "10px", fontSize: "11px" } },
                h("div", { style: { backgroundColor: "#0A0D12", padding: "6px 10px", borderRadius: "8px", border: "1px solid #1A2232" } },
                    h("div", { style: { color: "#64748B", fontSize: "9px", fontWeight: "700" } }, "SENSEX"),
                    h("div", { style: { fontWeight: "800", fontFamily: "monospace", color: (sensexQ.net_change || 0) >= 0 ? "#10B981" : "#EF4444" } },
                        sensexQ.last_price ? `${sensexQ.last_price.toFixed(1)}` : "—"
                    )
                ),
                h("div", { style: { backgroundColor: "#0A0D12", padding: "6px 10px", borderRadius: "8px", border: "1px solid #1A2232" } },
                    h("div", { style: { color: "#64748B", fontSize: "9px", fontWeight: "700" } }, "NIFTY 50"),
                    h("div", { style: { fontWeight: "800", fontFamily: "monospace", color: (niftyQ.net_change || 0) >= 0 ? "#10B981" : "#EF4444" } },
                        niftyQ.last_price ? `${niftyQ.last_price.toFixed(1)}` : "—"
                    )
                )
            ),
            h("div", { style: { display: "flex", alignItems: "center", gap: "8px" } },
                h("button", {
                    onClick: () => setDrawer(true),
                    style: { width: "34px", height: "34px", borderRadius: "10px", background: "linear-gradient(135deg, #10B981, #059669)", color: "#052E16", fontWeight: "900", fontSize: "14px", border: "none", cursor: "pointer", flexShrink: 0 }
                }, "R"),
                h("input", {
                    type: "text",
                    placeholder: `Search Stocks, F&O, MCX...`,
                    value: query,
                    onChange: (e) => setQuery(e.target.value),
                    style: { flex: 1, backgroundColor: "#151B28", border: "1px solid #1E2738", borderRadius: "10px", padding: "8px 12px", color: "#fff", fontSize: "12px", outline: "none" }
                }),
                h("span", { style: { fontSize: "9px", fontWeight: "800", padding: "5px 8px", borderRadius: "8px", backgroundColor: online ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.15)", color: online ? "#10B981" : "#EF4444" } }, online ? "LIVE" : "OFF")
            ),
            searchHits.length > 0 && h("div", { style: { backgroundColor: "#151B28", border: "1px solid #263147", borderRadius: "10px", marginTop: "8px", overflow: "hidden" } },
                searchHits.map((item) => h("div", {
                    key: item.symbol,
                    onClick: () => openPad(item, "BUY", item.lot),
