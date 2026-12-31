"use client";
import React from "react";

const h = React.createElement;

export function OptionsView({ theme, ocUnd, setOcUnd, loadOC, oc, openPad }) {
    const underlyings = ["NIFTY 50", "BANKNIFTY", "FINNIFTY", "SENSEX"];
    return h("div", { className: "space-y-3" },
        h("div", { className: "flex justify-between items-center" },
            h("select", {
                value: ocUnd,
                onChange: (e) => setOcUnd(e.target.value),
                style: { backgroundColor: theme.bgCard, borderColor: theme.border },
                className: "text-xs font-bold p-2 rounded-lg border text-white"
            }, underlyings.map((u) => h("option", { key: u, value: u }, u))),
            h("button", {
                onClick: () => loadOC(ocUnd),
                className: "text-xs px-3 py-1.5 rounded-lg bg-slate-800 text-white"
            }, "Refresh")
        ),
        h("div", {
            style: { backgroundColor: theme.bgCard, borderColor: theme.border },
            className: "rounded-xl border overflow-hidden text-xs"
        },
            h("div", { className: "grid grid-cols-3 bg-slate-900 p-2 font-bold text-slate-400 text-center" },
                h("span", null, "CALL"),
                h("span", null, "STRIKE"),
                h("span", null, "PUT")
            ),
            oc.length === 0
                ? h("div", { className: "p-6 text-center text-slate-400" }, "Loading Option Chain...")
                : oc.slice(0, 15).map((r) => {
                    const ce = r.call_options || {};
                    const pe = r.put_options || {};
                    const ceMd = ce.market_data || {};
                    const peMd = pe.market_data || {};
                    return h("div", {
                        key: r.strike_price,
                        style: { borderColor: theme.border },
                        className: "grid grid-cols-3 border-t items-center text-center"
                    },
                        h("button", {
                            onClick: () => openPad({ name: `${ocUnd} ${r.strike_price} CE`, symbol: ce.instrument_key, ltp: ceMd.ltp || 0 }, "BUY", 75),
                            className: "p-2.5 text-left pl-3"
                        },
                            h("div", { className: "font-bold text-emerald-400" }, `₹${ceMd.ltp || 0}`),
                            h("div", { className: "text-[10px] text-slate-400" }, `OI: ${ceMd.oi || 0}`)
                        ),
                        h("div", { className: "py-2.5 font-bold bg-slate-900/60" }, r.strike_price),
                        h("button", {
                            onClick: () => openPad({ name: `${ocUnd} ${r.strike_price} PE`, symbol: pe.instrument_key, ltp: peMd.ltp || 0 }, "BUY", 75),
                            className: "p-2.5 text-right pr-3"
                        },
                            h("div", { className: "font-bold text-rose-400" }, `₹${peMd.ltp || 0}`),
                            h("div", { className: "text-[10px] text-slate-400" }, `OI: ${peMd.oi || 0}`)
                        )
                    );
                })
        )
    );
}

export function BookAndAlgoView({ tab, theme, orders, positions, mtm, killAll, syncBook, algo, toggleAlgo, tok, setTok, saveToken }) {
    if (tab === "orders") {
        return h("div", { className: "space-y-2" },
            h("div", { className: "flex justify-between text-xs text-slate-400" },
                h("span", null, `ORDERS (${orders.length})`),
                h("button", { onClick: syncBook, className: "text-violet-400" }, "Sync")
            ),
            orders.length === 0
                ? h("div", { className: "text-center py-10 text-xs text-slate-400" }, "No orders today.")
                : orders.map((o) => h("div", {
                    key: o.order_id,
                    style: { backgroundColor: theme.bgCard, borderColor: theme.border },
                    className: "p-3 rounded-xl border text-xs flex justify-between items-center"
                },
                    h("div", null,
                        h("div", { className: "font-bold" }, o.trading_symbol),
                        h("div", { className: "text-[10px] text-slate-400" }, `${o.transaction_type} • ${o.quantity} • ${o.order_type}`)
                    ),
                    h("span", { className: "px-2 py-0.5 rounded bg-slate-800 text-[10px] uppercase" }, o.status)
                ))
        );
    }

    if (tab === "portfolio") {
        return h("div", { className: "space-y-3" },
            h("div", {
                style: { backgroundColor: theme.bgCard, borderColor: theme.border },
                className: "p-4 rounded-xl border flex justify-between items-center"
            },
                h("div", null,
                    h("div", { className: "text-[11px] text-slate-400" }, "INTRADAY / F&O MTM"),
                    h("div", {
                        style: { color: mtm >= 0 ? theme.profit : theme.loss },
                        className: "text-2xl font-extrabold font-mono"
                    }, mtm >= 0 ? `+₹${mtm.toFixed(2)}` : `-₹${Math.abs(mtm).toFixed(2)}`)
                ),
                h("button", {
                    onClick: killAll,
                    className: "bg-rose-600 text-white text-xs font-extrabold px-3.5 py-2.5 rounded-lg"
                }, "KILL-SWITCH")
            ),
            positions.map((p) => h("div", {
                key: p.instrument_token,
                style: { backgroundColor: theme.bgCard, borderColor: theme.border },
                className: "p-3 rounded-xl border text-xs flex justify-between items-center"
            },
                h("div", null,
                    h("div", { className: "font-bold" }, p.trading_symbol),
                    h("div", { className: "text-[10px] text-slate-400" }, `Qty: ${p.quantity} • Avg: ₹${p.average_price}`)
                ),
                h("span", {
                    style: { color: Number(p.pnl) >= 0 ? theme.profit : theme.loss },
                    className: "font-bold font-mono"
                }, `₹${Number(p.pnl || 0).toFixed(2)}`)
            ))
        );
    }

    return h("div", { className: "space-y-4" },
        h("div", {
            style: { backgroundColor: theme.bgCard, borderColor: theme.border },
            className: "p-4 rounded-xl border flex justify-between items-center"
        },
            h("div", null,
                h("div", { className: "font-bold text-sm" }, "24/7 Auto-Trader & Trailing SL"),
                h("div", { className: "text-[11px] text-slate-400" }, "RSI Peak Exit + 3:15 PM Square-Off")
            ),
            h("button", {
                onClick: toggleAlgo,
                style: { backgroundColor: algo.running ? theme.loss : theme.profit },
                className: "px-4 py-2 rounded-lg font-bold text-xs text-white"
            }, algo.running ? "STOP" : "START")
        ),
        h("div", {
            style: { backgroundColor: theme.bgCard, borderColor: theme.border },
            className: "p-3.5 rounded-xl border space-y-2"
        },
            h("div", { className: "text-xs font-bold" }, "Daily Upstox Access Token"),
            h("div", { className: "flex gap-2" },
                h("input", {
                    type: "password",
                    placeholder: "Paste token...",
                    value: tok,
                    onChange: (e) => setTok(e.target.value),
                    className: "flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                }),
                h("button", {
                    onClick: saveToken,
                    style: { backgroundColor: theme.accent },
                    className: "px-3 py-2 rounded-lg text-xs font-bold text-white"
                }, "Save")
            )
        ),
        h("div", {
            style: { backgroundColor: theme.bgCard, borderColor: theme.border },
            className: "p-3 rounded-xl border"
        },
            h("div", { className: "text-xs font-bold mb-2 text-slate-300" }, "Live Engine Logs"),
            h("div", { className: "space-y-1 max-h-52 overflow-y-auto font-mono text-[10px] text-slate-400" },
                (algo.logs || []).length === 0
                    ? h("div", null, "No logs yet.")
                    : algo.logs.map((l, idx) => h("div", { key: idx, className: "border-b border-slate-800 pb-1" }, l))
            )
        )
    );
}

export function OrderPadModal({ theme, pad, setPad, side, setSide, prod, setProd, otype, setOtype, qty, setQty, price, setPrice, sendOrder }) {
    if (!pad) return null;
    return h("div", { className: "fixed inset-0 bg-black/75 z-40 flex items-end justify-center" },
        h("div", {
            style: { backgroundColor: theme.bgCard, borderColor: theme.border },
            className: "w-full max-w-md rounded-t-2xl border-t p-4 space-y-3"
        },
            h("div", { className: "flex justify-between items-center" },
                h("div", null,
                    h("div", { className: "font-bold text-base" }, pad.name),
                    h("div", { className: "text-xs text-slate-400" }, `LTP: ₹${pad.ltp}`)
                ),
                h("button", { onClick: () => setPad(null), className: "text-slate-400 text-sm px-2" }, "✕")
            ),
            h("div", { className: "grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-900" },
                h("button", {
                    onClick: () => setSide("BUY"),
                    style: { backgroundColor: side === "BUY" ? theme.profit : "transparent" },
                    className: "py-2 rounded-lg font-bold text-xs text-white"
                }, "BUY"),
                h("button", {
                    onClick: () => setSide("SELL"),
