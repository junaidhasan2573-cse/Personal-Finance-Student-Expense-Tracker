import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCurrency, getCurrencySymbol } from '../../utils/formatters';

function CustomXAxisTick({ x, y, payload, data }) {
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

function CustomBarTooltip({ active, payload, label, currency, hideBalances }) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-title">{label} 2026</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="chart-tooltip-row">
          <span className="chart-tooltip-label">
            <span
              className="chart-legend-dot"
              style={{
                backgroundColor:
                  entry.dataKey === 'income' ? '#2E7055' : '#D8B26A',
              }}
            />
            {entry.dataKey === 'income' ? 'Income' : 'Expenses'}
          </span>
          <strong className="tabular-nums">
            {formatCurrency(entry.value, { currency, hideBalances })}
          </strong>
        </div>
      ))}
    </div>
  );
}

export default function IncomeExpenseBarChart({
  data = [],
  currency = 'BDT',
  hideBalances = false,
  height = 232,
}) {
  const maxVal = data.reduce(
    (max, item) => Math.max(max, Number(item.income) || 0, Number(item.expenses) || 0),
    16000
  );
  const yAxisMax = Math.ceil(maxVal / 4000) * 4000;
  const ticks = [];
  for (let val = 0; val <= yAxisMax; val += yAxisMax / 4) {
    ticks.push(Math.round(val));
  }

  const formatYAxis = (value) => {
    if (hideBalances) return '••';
    if (value === 0) return '0';
    return `${Math.round(value / 1000)}k`;
  };

  return (
    <div className="chart-box" style={{ height: `${height}px` }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 8, left: -16, bottom: 4 }}
          barGap={6}
          barCategoryGap="24%"
        >
          <CartesianGrid
            vertical={false}
            stroke="var(--border-default)"
            strokeDasharray="0"
          />
          <XAxis
            dataKey="label"
            axisLine={{ stroke: 'var(--border-default)' }}
            tickLine={false}
            tick={<CustomXAxisTick data={data} />}
          />
          <YAxis
            domain={[0, yAxisMax]}
            ticks={ticks}
            tickFormatter={formatYAxis}
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
          />
          <Tooltip
            cursor={{ fill: 'rgba(23, 63, 50, 0.04)', radius: 8 }}
            content={
              <CustomBarTooltip
                currency={currency}
                hideBalances={hideBalances}
                symbol={getCurrencySymbol(currency)}
              />
            }
          />
          <Bar
            dataKey="income"
            name="Income"
            radius={[6, 6, 0, 0]}
            maxBarSize={24}
          >
            {data.map((entry) => (
              <Cell
                key={`income-${entry.monthKey}`}
                fill={entry.isCurrent ? '#2E7055' : '#84AC9A'}
              />
            ))}
          </Bar>
          <Bar
            dataKey="expenses"
            name="Expenses"
            radius={[6, 6, 0, 0]}
            maxBarSize={24}
          >
            {data.map((entry) => (
              <Cell
                key={`expenses-${entry.monthKey}`}
                fill={entry.isCurrent ? '#D8B26A' : '#E6CFA3'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}