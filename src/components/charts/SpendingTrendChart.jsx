import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCurrency } from '../../utils/formatters';

function CustomTrendXAxisTick({ x, y, payload, data }) {
  const match = data.find((item) => item.label === payload.value);
  const isCurrent = Boolean(match?.isCurrent);

  return (
    <g transform={`translate(${x},${y})`}>
      <text
        x={0}
        y={0}
        dy={16}
        textAnchor="middle"
        fill={isCurrent ? 'var(--text-primary)' : 'var(--text-secondary)'}
        fontSize={12}
        fontWeight={isCurrent ? 600 : 400}
      >
        {payload.value}
      </text>
    </g>
  );
}

function CustomTrendDot({ cx, cy, payload, currency, hideBalances }) {
  if (cx === undefined || cy === undefined) return null;

  if (!payload?.isCurrent) {
    return (
      <circle
        cx={cx}
        cy={cy}
        r={4}
        fill="var(--bg-surface)"
        stroke="#2E7055"
        strokeWidth={2}
      />
    );
  }

  const formattedLabel = formatCurrency(payload.expenses, {
    currency,
    hideBalances,
  });
  const pillWidth = Math.max(66, formattedLabel.length * 8 + 18);
  const pillHeight = 26;
  const pillX = cx - pillWidth / 2;
  const pillY = cy - pillHeight - 12;

  return (
    <g>
      <rect
        x={pillX}
        y={pillY}
        width={pillWidth}
        height={pillHeight}
        rx={8}
        fill="#173F32"
      />
      <text
        x={cx}
        y={pillY + pillHeight / 2 + 4}
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize={12}
        fontWeight={600}
      >
        {formattedLabel}
      </text>
      <circle
        cx={cx}
        cy={cy}
        r={4.5}
        fill="#173F32"
        stroke="var(--bg-surface)"
        strokeWidth={2}
      />
    </g>
  );
}

function CustomTrendTooltip({ active, payload, label, currency, hideBalances }) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-title">{label} 2026</div>
      <div className="chart-tooltip-row">
        <span className="chart-tooltip-label">
          <span
            className="chart-legend-dot"
            style={{ backgroundColor: '#2E7055' }}
          />
          Expenses
        </span>
        <strong className="tabular-nums">
          {formatCurrency(payload[0].value, { currency, hideBalances })}
        </strong>
      </div>
    </div>
  );
}

export default function SpendingTrendChart({
  data = [],
  currency = 'BDT',
  hideBalances = false,
  height = 228,
}) {
  const values = data.map((item) => Number(item.expenses) || 0);
  const minExpense = values.length > 0 ? Math.min(...values) : 6000;
  const maxExpense = values.length > 0 ? Math.max(...values) : 12000;

  // Keep the clean 6k–12k Figma axis when data fits, otherwise adapt cleanly
  let yMin = 6000;
  let yMax = 12000;

  if (minExpense < 6000) {
    yMin = Math.max(0, Math.floor(minExpense / 2000) * 2000 - 2000);
  }
  if (maxExpense > 11500) {
    yMax = Math.ceil(maxExpense / 2000) * 2000 + 2000;
  }

  const step = Math.max(2000, Math.ceil((yMax - yMin) / 3 / 1000) * 1000);
  const ticks = [];
  for (let val = yMin; val <= yMax; val += step) {
    ticks.push(val);
  }

  const formatYAxis = (value) => {
    if (hideBalances) return '••';
    if (value === 0) return '0';
    return `${Math.round(value / 1000)}k`;
  };

  return (
    <div className="chart-box" style={{ height: `${height}px` }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 34, right: 34, left: -16, bottom: 4 }}
        >
          <defs>
            <linearGradient id="pennywiseTrendFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DDF3E5" stopOpacity={0.68} />
              <stop offset="100%" stopColor="#EEF8F1" stopOpacity={0.28} />
            </linearGradient>
          </defs>

          <CartesianGrid
            vertical={false}
            stroke="var(--border-default)"
            strokeDasharray="0"
          />

          <XAxis
            dataKey="label"
            axisLine={{ stroke: 'var(--border-default)' }}
            tickLine={false}
            tick={<CustomTrendXAxisTick data={data} />}
          />

          <YAxis
            domain={[yMin, ticks[ticks.length - 1] || yMax]}
            ticks={ticks}
            tickFormatter={formatYAxis}
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
          />

          <Tooltip
            cursor={{ stroke: 'var(--border-strong)', strokeDasharray: '3 3' }}
            content={
              <CustomTrendTooltip
                currency={currency}
                hideBalances={hideBalances}
              />
            }
          />

          <Area
            type="linear"
            dataKey="expenses"
            stroke="#2E7055"
            strokeWidth={2.4}
            fill="url(#pennywiseTrendFill)"
            dot={
              <CustomTrendDot
                currency={currency}
                hideBalances={hideBalances}
              />
            }
            activeDot={{
              r: 5.5,
              fill: '#173F32',
              stroke: '#FFFFFF',
              strokeWidth: 2,
            }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}