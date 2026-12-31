
"use client";
import React, { useState, useEffect } from "react";
import { APP_CONFIG } from "../theme.config";

const WATCHLIST_TABS = {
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
    const [activeTab, setActiveTab] = useState("watchlist");
    const [wlSegment, setWlSegment] = useState("Indices");
    const [quotes, setQuotes] = useState({});
    const [optionChain, setOptionChain] = useState([]);
    const [ocUnderlying, setOcUnderlying] = useState("NIFTY 50");
    const [orders, setOrders] = useState([]);
    const [positions, setPositions] = useState([]);
    const [algoStatus, setAlgoStatus] = useState({ running: false, logs: [], exec_syms: [] });
    const [tokenInput, setTokenInput] = useState("");
    const [apiOnline, setApiOnline] = useState(false);

    const [selectedOrder, setSelectedOrder] = useState(null);
    const [orderSide, setOrderSide] = useState("BUY");
    const [orderType, setOrderType] = useState("MARKET");
    const [productType, setProductType] = useState("I");
    const [qty, setQty] = useState(75);
    const [limitPrice, setLimitPrice] = useState(0);
    const [toast, setToast] = useState("");

    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(""), 3200);
    };

    const fetchDashboardData = async () => {
        try {
            const hRes = await fetch(`${apiBaseUrl}/api/health`);
            if (hRes.ok) setApiOnline(true);

            const allSyms = [
                ...WATCHLIST_TABS.Indices.map((i) => i.symbol),
                ...WATCHLIST_TABS.Stocks.map((i) => i.symbol),
            ].join(",");

            const qRes = await fetch(`${apiBaseUrl}/api/quotes?symbols=${encodeURIComponent(allSyms)}`);
            const qJson = await qRes.json();
            if (qJson.data) setQuotes(qJson.data);

            const aRes = await fetch(`${apiBaseUrl}/api/algo/status`);
            const aJson = await aRes.json();
            setAlgoStatus(aJson);
        } catch {
            setApiOnline(false);
        }
    };

    const fetchOrdersAndPositions = async () => {
        try {
            const [oRes, pRes] = await Promise.all([
                fetch(`${apiBaseUrl}/api/orders`),
                fetch(`${apiBaseUrl}/api/positions`),
            ]);
            const oJson = await oRes.json();
            const pJson = await pRes.json();
            setOrders(oJson.data || []);
            setPositions(pJson.data || []);
        } catch {
            showToast("Failed to sync orders/positions");
        }
    };

    const fetchOptionChain = async (und = ocUnderlying) => {
        try {
            const res = await fetch(`${apiBaseUrl}/api/option-chain?underlying=${encodeURIComponent(und)}`);
            const json = await res.json();
            if (json.data) setOptionChain(json.data);
        } catch {
            showToast("Option chain load error");
        }
    };

    useEffect(() => {
        fetchDashboardData();
        const timer = setInterval(fetchDashboardData, 5000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        if (activeTab === "options") fetchOptionChain(ocUnderlying);
        if (activeTab === "orders" || activeTab === "portfolio") fetchOrdersAndPositions();
    }, [activeTab, ocUnderlying]);

    const openOrderPad = (item, side = "BUY", defaultQty = 1) => {
        const qData = quotes[item.symbol] || {};
        const ltp = item.ltp || qData.last_price || 0;
        setSelectedOrder({ ...item, ltp });
        setOrderSide(side);
        setQty(defaultQty);
        setLimitPrice(ltp);
    };

    const handlePlaceOrder = async () => {
        if (!selectedOrder) return;
        try {
            const res = await fetch(`${apiBaseUrl}/api/order/place`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    instrument_token: selectedOrder.symbol,
                    symbol: selectedOrder.name,
                    quantity: Number(qty),
                    transaction_type: orderSide,
                    order_type: orderType,
                    product: productType,
                    price: orderType === "LIMIT" ? Number(limitPrice) : 0,
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.detail || "Order failed");
            showToast(`Order Placed: ${orderSide} ${selectedOrder.name}`);
            setSelectedOrder(null);
            fetchOrdersAndPositions();
        } catch (err) {
            showToast(`Error: ${err.message}`);
        }
    };

    const toggleAlgoEngine = async () => {
        try {
            const nextState = !algoStatus.running;
            const res = await fetch(`${apiBaseUrl}/api/algo/control`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ running: nextState }),
            });
            const data = await res.json();
            setAlgoStatus((prev) => ({ ...prev, running: data.running }));
            showToast(data.running ? "RAJX_ALGO Engine STARTED" : "RAJX_ALGO Engine STOPPED");
        } catch {
            showToast("Failed to toggle Algo Engine");
        }
    };

    const handleKillSwitch = async () => {
        try {
            await fetch(`${apiBaseUrl}/api/kill-switch`, { method: "POST" });
            showToast("KILL-SWITCH EXECUTED! All F&O/Intraday Exited.");
            fetchOrdersAndPositions();
        } catch {
            showToast("Kill-Switch Error");
        }
    };

    const saveDailyToken = async () => {
        if (!tokenInput.trim()) return;
        try {
            await fetch(`${apiBaseUrl}/api/auth`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token: tokenInput.trim() }),
            });
            setTokenInput("");
            showToast("Daily Upstox Token Updated!");
            fetchDashboardData();
        } catch {
            showToast("Token update failed");
        }
    };

    const totalMtm = positions.reduce((acc, p) => acc + Number(p.pnl || 0), 0);

    return (
        <div
            style={{ backgroundColor: theme.bgPrimary, color: theme.textPrimary }}
            className="min-h-screen max-w-md mx-auto flex flex-col justify-between font-sans select-none relative"
        >
            <header style={{ backgroundColor: theme.bgCard, borderColor: theme.border }} className="p-3 border-b sticky top-0 z-20">
                <div className="flex justify-between items-center mb-2.5">
                    <div className="flex items-center gap-2">
                        <div style={{ backgroundColor: theme.accent }} className="w-7 h-7 rounded-lg flex items-center justify-center font-extrabold text-white text-sm">
                            R
                        </div>
                        <span className="font-extrabold text-base tracking-wide">{appName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                                apiOnline
                                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                                    : "bg-rose-500/10 text-rose-400 border-rose-500/30"
                            }`}
                        >
                            {apiOnline ? "● PROXY LIVE" : "● OFFLINE"}
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                    {WATCHLIST_TABS.Indices.slice(0, 2).map((idx) => {
                        const q = quotes[idx.symbol] || {};
                        const ltp = q.last_price || 0;
                        const netChg = q.net_change || 0;
                        return (
                            <div key={idx.symbol} style={{ backgroundColor: theme.bgPrimary }} className="p-2 rounded-lg flex justify-between items-center">
                                <span className="font-semibold text-[11px]">{idx.name}</span>
                                <span style={{ color: netChg >= 0 ? theme.profit : theme.loss }} className="font-mono font-bold">
                                    {ltp ? ltp.toFixed(1) : "--"}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </header>

            <main className="flex-1 overflow-y-auto p-3 pb-24">
                {activeTab === "watchlist" && (
