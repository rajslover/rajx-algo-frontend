"use client";
import React, { useState } from "react";

const h = React.createElement;

const LIST_DATA = {
    Watchlist: [
        { name: "NIFTY 50", exch: "NSE INDEX", symbol: "NSE_INDEX|Nifty 50", lot: 75 },
        { name: "BANKNIFTY", exch: "NSE INDEX", symbol: "NSE_INDEX|Nifty Bank", lot: 30 },
        { name: "RELIANCE", exch: "NSE EQ", symbol: "NSE_EQ|INE002A01018", lot: 1 },
        { name: "HDFCBANK", exch: "NSE EQ", symbol: "NSE_EQ|INE040A01034", lot: 1 },
        { name: "ICICIBANK", exch: "NSE EQ", symbol: "NSE_EQ|INE090A01021", lot: 1 },
        { name: "TATAMOTORS", exch: "NSE EQ", symbol: "NSE_EQ|INE155A01022", lot: 1 },
        { name: "VEDL", exch: "NSE EQ", symbol: "NSE_EQ|INE205A01025", lot: 1 },
        { name: "YESBANK", exch: "NSE EQ", symbol: "NSE_EQ|INE528G01035", lot: 1 },
    ],
    Commodity: [
        { name: "GOLD (MCX)", exch: "MCX FUT", symbol: "MCX_FO|GOLD", lot: 1 },
        { name: "SILVER (MCX)", exch: "MCX FUT", symbol: "MCX_FO|SILVER", lot: 1 },
        { name: "CRUDE OIL", exch: "MCX FUT", symbol: "MCX_FO|CRUDEOIL", lot: 1 },
        { name: "NATURAL GAS", exch: "MCX FUT", symbol: "MCX_FO|NATURALGAS", lot: 1 },
    ],
};

export default function MarketScreens({ tab, quotes, oc, ocUnd, setOcUnd, loadOC, orders, positions, holdings, mtm, killAll, syncBook, openPad }) {
    const [listTab, setListTab] = useState("Watchlist");
    const [ordTab, setOrdTab] = useState("Open");
    const [posFilter, setPosFilter] = useState("All");
    const [holdTab, setHoldTab] = useState("Stocks");

    const card = { backgroundColor: "#121721", border: "1px solid #1E2738", borderRadius: "14px", padding: "14px", marginBottom: "10px" };
    const pill = (active) => ({
        backgroundColor: active ? "#10B981" : "#151B28",
        color: active ? "#052E16" : "#94A3B8",
        border: active ? "1px solid #34D399" : "1px solid #1E2738",
        borderRadius: "20px",
        padding: "6px 14px",
        fontSize: "12px",
        fontWeight: "700",
        cursor: "pointer",
    });

    if (tab === "lists") {
        return h("div", null,
            h("div", { style: { display: "flex", gap: "8px", marginBottom: "14px", overflowX: "auto" } },
                ["Watchlist", "Options", "Commodity"].map((t) =>
                    h("button", { key: t, onClick: () => setListTab(t), style: pill(listTab === t) }, t)
                )
            ),
            listTab === "Options"
                ? h("div", null,
                    h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" } },
                        h("select", {
                            value: ocUnd,
                            onChange: (e) => setOcUnd(e.target.value),
                            style: { backgroundColor: "#121721", border: "1px solid #1E2738", borderRadius: "10px", padding: "8px 12px", color: "#fff", fontWeight: "700", fontSize: "12px" }
                        }, ["NIFTY 50", "BANKNIFTY", "FINNIFTY", "SENSEX"].map((u) => h("option", { key: u, value: u }, u))),
                        h("button", { onClick: () => loadOC(ocUnd), style: pill(true) }, "Refresh Chain")
                    ),
                    h("div", { style: { backgroundColor: "#121721", borderRadius: "14px", border: "1px solid #1E2738", overflow: "hidden" } },
                        h("div", { style: { display: "grid", gridTemplateColumns: "1fr 86px 1fr", padding: "10px", backgroundColor: "#0D1118", fontSize: "11px", fontWeight: "700", color: "#64748B", textAlign: "center" } },
                            h("span", null, "CALL (LTP)"), h("span", null, "STRIKE"), h("span", null, "PUT (LTP)")
                        ),
                        oc.length === 0
                            ? h("div", { style: { padding: "28px", textAlign: "center", fontSize: "12px", color: "#64748B" } }, "Save daily token in Profile (R) to load live Option Chain.")
                            : oc.slice(0, 15).map((r) => {
                                const ce = r.call_options || {}, pe = r.put_options || {}, ceMd = ce.market_data || {}, peMd = pe.market_data || {};
                                return h("div", { key: r.strike_price, style: { display: "grid", gridTemplateColumns: "1fr 86px 1fr", borderTop: "1px solid #1E2738", alignItems: "center", textAlign: "center" } },
                                    h("button", { onClick: () => openPad({ name: `${ocUnd} ${r.strike_price} CE`, symbol: ce.instrument_key, ltp: ceMd.ltp || 0 }, "BUY", 75), style: { background: "none", border: "none", padding: "10px", textAlign: "left", cursor: "pointer" } },
                                        h("div", { style: { color: "#10B981", fontWeight: "700", fontSize: "13px" } }, `₹${ceMd.ltp || 0}`),
                                        h("div", { style: { color: "#64748B", fontSize: "10px" } }, `OI ${ceMd.oi || 0}`)
                                    ),
                                    h("div", { style: { backgroundColor: "#0D1118", padding: "10px 4px", fontWeight: "800", fontSize: "12px" } }, r.strike_price),
                                    h("button", { onClick: () => openPad({ name: `${ocUnd} ${r.strike_price} PE`, symbol: pe.instrument_key, ltp: peMd.ltp || 0 }, "BUY", 75), style: { background: "none", border: "none", padding: "10px", textAlign: "right", cursor: "pointer" } },
                                        h("div", { style: { color: "#EF4444", fontWeight: "700", fontSize: "13px" } }, `₹${peMd.ltp || 0}`),
                                        h("div", { style: { color: "#64748B", fontSize: "10px" } }, `OI ${peMd.oi || 0}`)
                                    )
                                );
                            })
                    )
                )
                : (LIST_DATA[listTab] || []).map((item) => {
                    const q = quotes[item.symbol] || {};
                    const chg = q.net_change || 0;
                    const up = chg >= 0;
                    return h("div", {
                        key: item.symbol,
                        onClick: () => openPad(item, "BUY", item.lot),
                        style: { ...card, display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }
                    },
                        h("div", null,
                            h("div", { style: { fontWeight: "700", fontSize: "14px" } }, item.name),
                            h("span", { style: { fontSize: "10px", color: "#64748B" } }, item.exch)
                        ),
                        h("div", { style: { textAlign: "right" } },
                            h("div", { style: { fontWeight: "700", fontSize: "15px", fontFamily: "monospace", color: up ? "#10B981" : "#EF4444" } }, q.last_price ? `₹${q.last_price.toFixed(2)}` : "₹0.00"),
                            h("div", { style: { fontSize: "11px", color: up ? "#10B981" : "#EF4444" } }, `${up ? "+" : ""}${chg.toFixed(2)}`)
                        )
                    );
                })
        );
    }

    if (tab === "orders") {
        const filteredOrders = orders.filter((o) => {
            const st = String(o.status || "").toLowerCase();
            if (ordTab === "Open") return st.includes("open") || st.includes("pending");
            if (ordTab === "Closed") return st.includes("complete") || st.includes("reject") || st.includes("cancel");
            return true;
        });

        return h("div", null,
            h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" } },
                h("div", { style: { display: "flex", gap: "8px" } },
                    ["Open", "Closed", "All"].map((t) => h("button", { key: t, onClick: () => setOrdTab(t), style: pill(ordTab === t) }, t))
                ),
                h("button", { onClick: syncBook, style: { background: "none", border: "none", color: "#10B981", fontSize: "12px", fontWeight: "700", cursor: "pointer" } }, "↻ Sync")
            ),
            filteredOrders.length === 0
                ? h("div", { style: { ...card, textAlign: "center", padding: "36px 16px", color: "#64748B", fontSize: "13px" } }, `You have no ${ordTab.toLowerCase()} orders today.`)
                : filteredOrders.map((o) => h("div", { key: o.order_id, style: { ...card, display: "flex", justifyContent: "space-between", alignItems: "center" } },
                    h("div", null,
                        h("div", { style: { fontWeight: "700", fontSize: "13px" } }, o.trading_symbol),
                        h("div", { style: { fontSize: "11px", color: "#64748B", marginTop: "3px" } }, `${o.transaction_type} • ${o.quantity} Qty • ${o.order_type}`)
                    ),
                    h("span", { style: { fontSize: "10px", fontWeight: "700", padding: "4px 8px", borderRadius: "6px", backgroundColor: "#1E293B", color: "#E2E8F0", textTransform: "uppercase" } }, o.status)
                ))
        );
    }

    if (tab === "positions") {
        const filteredPos = positions.filter((p) => {
            if (posFilter === "Intraday") return p.product === "I";
            if (posFilter === "F&O") return String(p.exchange || "").includes("FO");
            return true;
        });

        return h("div", null,
            h("div", { style: { display: "flex", gap: "8px", marginBottom: "12px" } },
                ["All", "Intraday", "F&O"].map((f) => h("button", { key: f, onClick: () => setPosFilter(f), style: pill(posFilter === f) }, f))
            ),
            h("div", { style: { ...card, background: "linear-gradient(135deg, #121824, #0F231E)", border: "1px solid #1E3A34", display: "flex", justifyContent: "space-between", alignItems: "center" } },
                h("div", null,
                    h("div", { style: { fontSize: "11px", color: "#94A3B8", fontWeight: "600" } }, "Total P&L"),
