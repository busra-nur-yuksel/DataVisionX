import React from "react";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    ScatterChart,
    Scatter,
    LineChart,
    Line,
    AreaChart,
    Area,
    RadarChart,
    Radar,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    RadialBarChart,
    RadialBar,
    PieChart,
    Pie,
    Cell,
    ComposedChart,
} from "recharts";

type Props = { analysis: any };

// ----- Aurora renkleri -----
const GRID = "#1E293B";
const TICK = "#E5E7EB";

const AURORA_COLORS = ["#38BDF8", "#6366F1", "#E879F9", "#F97316", "#22C55E"];

function buildHistogram(rows: any[], key: string, bins = 8) {
    const vals = rows.map((r) => r[key]).filter((v) => typeof v === "number");
    if (!vals.length) return [];

    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const step = (max - min) / bins || 1;

    const buckets = Array.from({ length: bins }, (_, i) => ({
        name: `${(min + i * step).toFixed(0)}-${(min + (i + 1) * step).toFixed(0)}`,
        value: 0,
    }));

    vals.forEach((v) => {
        let idx = Math.floor((v - min) / step);
        if (idx >= bins) idx = bins - 1;
        buckets[idx].value++;
    });

    return buckets;
}

function buildSeries(rows: any[], key: string) {
    return rows
        .map((r, i) => ({
            index: i + 1,
            value: typeof r[key] === "number" ? r[key] : Number(r[key]),
        }))
        .filter((d) => !isNaN(d.value))
        .slice(0, 300);
}

// Pearson correlation
function pearson(x: number[], y: number[]) {
    const n = x.length;
    const mx = x.reduce((a, b) => a + b, 0) / n;
    const my = y.reduce((a, b) => a + b, 0) / n;
    let num = 0,
        dx = 0,
        dy = 0;
    for (let i = 0; i < n; i++) {
        const a = x[i] - mx;
        const b = y[i] - my;
        num += a * b;
        dx += a * a;
        dy += b * b;
    }
    return num / Math.sqrt(dx * dy);
}

function heatColor(v: number) {
    const t = (v + 1) / 2; // 0–1
    const r = Math.round(56 + t * 120); // mavi -> pembe
    const g = Math.round(189 - t * 80);
    const b = Math.round(248 - t * 40);
    return `rgb(${r},${g},${b})`;
}

export default function ChartView({ analysis }: Props) {
    if (!analysis) return null;

    const rows = analysis.parsedRows;
    const columns = analysis.columns;
    const firstRow = rows[0] || {};

    const numericColumns = columns.filter(
        (c: string) => typeof firstRow[c] === "number"
    );

    // İlk 9 sayısal kolon için 9 farklı tip
    const chartCols = numericColumns.slice(0, 9);
    const chartKinds = [
        "histogram",
        "line",
        "area",
        "scatter",
        "bar",
        "radar",
        "radialBar",
        "composed",
        "pie",
    ] as const;

    // Heatmap verisi
    const heatVals: Record<string, number[]> = {};
    numericColumns.forEach((c: string) => {
        heatVals[c] = rows
            .map((r: any) => r[c])
            .filter((v: any) => typeof v === "number");
    });

    const heatmap = numericColumns.map((ca: string) =>
        numericColumns.map((cb: string) => pearson(heatVals[ca], heatVals[cb]))
    );

    // Pairplot için ilk 4
    const pairCols = numericColumns.slice(0, 4);

    return (
        <div className="w-full bg-slate-900/80 border border-slate-800 rounded-3xl p-10 shadow-2xl mt-4">
            {/* Aurora başlık */}
            <h2
                className="
          text-3xl font-bold mb-6
          bg-gradient-to-r from-sky-400 via-indigo-400 to-pink-400
          bg-clip-text text-transparent
        "
            >
                Analysis Result
            </h2>

            <p className="text-slate-200 mb-4">
                <b>Rows:</b> {analysis.rowCount} • <b>Columns:</b> {analysis.columnCount}
            </p>

            {/* ===================== ANA GRAFİKLER ===================== */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
                {chartCols.map((col: string, i: number) => {
                    const kind = chartKinds[i] ?? "line";
                    const hist = buildHistogram(rows, col);
                    const series = buildSeries(rows, col);

                    return (
                        <div
                            key={col}
                            className="bg-slate-950/70 p-6 rounded-2xl border border-slate-800"
                        >
                            <h3 className="text-sm font-semibold mb-3 bg-gradient-to-r from-sky-300 via-indigo-300 to-pink-300 bg-clip-text text-transparent">
                                {kind === "histogram" && `Histogram – ${col}`}
                                {kind === "line" && `Line Chart – ${col}`}
                                {kind === "area" && `Area Chart – ${col}`}
                                {kind === "scatter" && `Scatter Plot – ${col}`}
                                {kind === "bar" && `Bar Chart – ${col}`}
                                {kind === "radar" && `Radar Chart – ${col}`}
                                {kind === "radialBar" && `Radial Bar Chart – ${col}`}
                                {kind === "composed" && `Composed Chart – ${col}`}
                                {kind === "pie" && `Pie Chart – ${col}`}
                            </h3>

                            <ResponsiveContainer width="100%" height={260}>
                                {/* 1) Histogram */}
                                {kind === "histogram" && (
                                    <BarChart data={hist}>
                                        <defs>
                                            <linearGradient id={`auroraHist-${col}`} x1="0" y1="0" x2="1" y2="0">
                                                <stop offset="0%" stopColor="#38BDF8" />
                                                <stop offset="50%" stopColor="#6366F1" />
                                                <stop offset="100%" stopColor="#E879F9" />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                                        <XAxis dataKey="name" tick={{ fill: TICK, fontSize: 10 }} />
                                        <YAxis tick={{ fill: TICK, fontSize: 10 }} />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: "#020617",
                                                border: "1px solid #4C1D95",
                                                color: "#F9FAFB",
                                            }}
                                        />
                                        <Bar dataKey="value" fill={`url(#auroraHist-${col})`} />
                                    </BarChart>
                                )}

                                {/* 2) Line */}
                                {kind === "line" && (
                                    <LineChart data={series}>
                                        <defs>
                                            <linearGradient id={`auroraLine-${col}`} x1="0" y1="0" x2="1" y2="0">
                                                <stop offset="0%" stopColor="#38BDF8" />
                                                <stop offset="50%" stopColor="#6366F1" />
                                                <stop offset="100%" stopColor="#E879F9" />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                                        <XAxis dataKey="index" tick={{ fill: TICK, fontSize: 10 }} />
                                        <YAxis tick={{ fill: TICK, fontSize: 10 }} />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: "#020617",
                                                border: "1px solid #4C1D95",
                                                color: "#F9FAFB",
                                            }}
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="value"
                                            stroke={`url(#auroraLine-${col})`}
                                            strokeWidth={2}
                                            dot={false}
                                        />
                                    </LineChart>
                                )}

                                {/* 3) Area */}
                                {kind === "area" && (
                                    <AreaChart data={series}>
                                        <defs>
                                            <linearGradient id={`auroraArea-${col}`} x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#38BDF8" stopOpacity={0.9} />
                                                <stop offset="50%" stopColor="#6366F1" stopOpacity={0.6} />
                                                <stop offset="100%" stopColor="#E879F9" stopOpacity={0.2} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                                        <XAxis dataKey="index" tick={{ fill: TICK, fontSize: 10 }} />
                                        <YAxis tick={{ fill: TICK, fontSize: 10 }} />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: "#020617",
                                                border: "1px solid #4C1D95",
                                                color: "#F9FAFB",
                                            }}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="value"
                                            stroke="#A5B4FC"
                                            fill={`url(#auroraArea-${col})`}
                                            strokeWidth={2}
                                        />
                                    </AreaChart>
                                )}

                                {/* 4) Scatter */}
                                {kind === "scatter" && (
                                    <ScatterChart>
                                        <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                                        <XAxis dataKey="index" type="number" tick={{ fill: TICK, fontSize: 10 }} />
                                        <YAxis dataKey="value" type="number" tick={{ fill: TICK, fontSize: 10 }} />
                                        <Tooltip
                                            cursor={{ strokeDasharray: "3 3" }}
                                            contentStyle={{
                                                backgroundColor: "#020617",
                                                border: "1px solid #4C1D95",
                                                color: "#F9FAFB",
                                            }}
                                        />
                                        <Scatter data={series} fill="#E879F9" />
                                    </ScatterChart>
                                )}

                                {/* 5) Bar (direct values) */}
                                {kind === "bar" && (
                                    <BarChart data={series}>
                                        <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                                        <XAxis dataKey="index" tick={{ fill: TICK, fontSize: 10 }} />
                                        <YAxis tick={{ fill: TICK, fontSize: 10 }} />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: "#020617",
                                                border: "1px solid #4C1D95",
                                                color: "#F9FAFB",
                                            }}
                                        />
                                        <Bar dataKey="value" fill="#8B5CF6" />
                                    </BarChart>
                                )}

                                {/* 6) Radar */}
                                {kind === "radar" && (
                                    <RadarChart
                                        data={hist}
                                        outerRadius={90}
                                        cx="50%"
                                        cy="50%"
                                    >
                                        <PolarGrid stroke={GRID} />
                                        <PolarAngleAxis dataKey="name" tick={{ fill: TICK, fontSize: 9 }} />
                                        <PolarRadiusAxis tick={{ fill: TICK, fontSize: 9 }} />
                                        <Radar
                                            dataKey="value"
                                            stroke="#38BDF8"
                                            fill="#38BDF8"
                                            fillOpacity={0.6}
                                        />
                                    </RadarChart>
                                )}

                                {/* 7) Radial Bar */}
                                {kind === "radialBar" && (
                                    <RadialBarChart
                                        innerRadius="40%"
                                        outerRadius="90%"
                                        data={hist}
                                        startAngle={90}
                                        endAngle={-270}
                                    >
                                        <RadialBar
                                            dataKey="value"
                                            background
                                            fill="#6366F1"
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: "#020617",
                                                border: "1px solid #4C1D95",
                                                color: "#F9FAFB",
                                            }}
                                        />
                                    </RadialBarChart>
                                )}

                                {/* 8) Composed */}
                                {kind === "composed" && (
                                    <ComposedChart data={hist}>
                                        <CartesianGrid stroke={GRID} />
                                        <XAxis dataKey="name" tick={{ fill: TICK, fontSize: 10 }} />
                                        <YAxis tick={{ fill: TICK, fontSize: 10 }} />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: "#020617",
                                                border: "1px solid #4C1D95",
                                                color: "#F9FAFB",
                                            }}
                                        />
                                        <Bar dataKey="value" fill="#4F46E5" />
                                        <Line type="monotone" dataKey="value" stroke="#F97316" />
                                    </ComposedChart>
                                )}

                                {/* 9) Pie */}
                                {kind === "pie" && (
                                    <PieChart>
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: "#020617",
                                                border: "1px solid #4C1D95",
                                                color: "#F9FAFB",
                                            }}
                                        />
                                        <Pie
                                            data={hist}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={90}
                                            label
                                        >
                                            {hist.map((_: any, idx: number) => (
                                                <Cell
                                                    key={idx}
                                                    fill={AURORA_COLORS[idx % AURORA_COLORS.length]}
                                                />
                                            ))}
                                        </Pie>
                                    </PieChart>
                                )}
                            </ResponsiveContainer>
                        </div>
                    );
                })}
            </div>

            {/* ===================== HEATMAP ===================== */}
            <h3 className="text-xl font-semibold text-fuchsia-200 mb-4">
                Correlation Heatmap
            </h3>

            <div className="overflow-x-auto mb-16">
                <table className="border-collapse">
                    <thead>
                        <tr>
                            <th></th>
                            {numericColumns.map((c: string) => (
                                <th
                                    key={c}
                                    className="p-2 text-xs text-fuchsia-100 font-medium"
                                >
                                    {c}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {numericColumns.map((ca: string, i: number) => (
                            <tr key={ca}>
                                <td className="p-2 text-xs text-fuchsia-100 font-medium">
                                    {ca}
                                </td>
                                {numericColumns.map((cb: string, j: number) => {
                                    const v = heatmap[i][j];
                                    return (
                                        <td
                                            key={ca + cb}
                                            className="w-10 h-10 text-center text-xs font-semibold"
                                            style={{
                                                backgroundColor: heatColor(v),
                                                color: Math.abs(v) > 0.6 ? "#020617" : "#111827",
                                            }}
                                        >
                                            {v.toFixed(2)}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* ===================== PAIRPLOT ===================== */}
            <h3 className="text-xl font-semibold text-fuchsia-200 mb-4">
                Pairplot (First 4 Numeric Columns)
            </h3>

            <div className="overflow-x-auto mb-4">
                <div
                    className="grid"
                    style={{ gridTemplateColumns: `repeat(${pairCols.length}, 220px)` }}
                >
                    {pairCols.map((rowCol: string) =>
                        pairCols.map((colCol: string) => {
                            const diag = rowCol === colCol;
                            const hist = buildHistogram(rows, colCol);
                            const scatterData = rows
                                .map((r: any) => ({
                                    x: r[rowCol],
                                    y: r[colCol],
                                }))
                                .slice(0, 250);

                            return (
                                <div
                                    key={`${rowCol}-${colCol}`}
                                    className="border border-slate-800 bg-slate-950/70 p-2"
                                    style={{ width: 220, height: 220 }}
                                >
                                    <small className="text-fuchsia-100 text-xs">
                                        {rowCol} vs {colCol}
                                    </small>

                                    <ResponsiveContainer width="100%" height="85%">
                                        {diag ? (
                                            <BarChart data={hist}>
                                                <XAxis dataKey="name" hide />
                                                <YAxis hide />
                                                <Bar dataKey="value" fill="#C084FC" />
                                            </BarChart>
                                        ) : (
                                            <ScatterChart>
                                                <XAxis dataKey="x" hide />
                                                <YAxis dataKey="y" hide />
                                                <Scatter data={scatterData} fill="#E879F9" />
                                            </ScatterChart>
                                        )}
                                    </ResponsiveContainer>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}
