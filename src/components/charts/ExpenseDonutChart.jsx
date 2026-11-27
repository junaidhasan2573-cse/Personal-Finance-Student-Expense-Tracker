import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { formatCurrency } from '../../utils/formatters';

function CustomDonutTooltip({ active, payload, currency, hideBalances }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-row">
        <span className="chart-tooltip-label">
          <span
            className="chart-legend-dot"
            style={{ backgroundColor: item.color }}
          />
          {item.name}
        </span>
        <strong className="tabular-nums">
          {formatCurrency(item.value, { currency, hideBalances })} ({item.percent}%)
        </strong>
      </div>
    </div>
  );
}

export default function ExpenseDonutChart({
  slices = [],
  totalSpent = 0,
  centerCaption = 'spent in Nov',
  currency = 'BDT',
  hideBalances = false,
}) {
  const hasSpending = totalSpent > 0;
  const chartData = hasSpending
    ? slices.filter((slice) => slice.value > 0)
    : [{ name: 'No expenses', value: 1, percent: 0, color: '#E6EAE6' }];

  return (
    <div className="donut-layout">
      <div className="donut-chart-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={58}
              outerRadius={82}
              startAngle={90}
              endAngle={-270}
              stroke="var(--bg-surface)"
              strokeWidth={2}
              isAnimationActive={false}
            >
              {chartData.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            {hasSpending && (
              <Tooltip
                content={
                  <CustomDonutTooltip
                    currency={currency}
                    hideBalances={hideBalances}
                  />
                }
              />
            )}
          </PieChart>
        </ResponsiveContainer>

        <div className="donut-center-label" aria-hidden="true">
          <div className="donut-center-value tabular-nums">
            {formatCurrency(totalSpent, { currency, hideBalances })}
          </div>
          <div className="donut-center-caption">{centerCaption}</div>
        </div>
      </div>

      <ul className="donut-legend" aria-label="Expense breakdown by category">
        {slices.map((slice) => (
          <li key={slice.name} className="donut-legend-row">
            <span className="donut-legend-left">
              <span
                className="chart-legend-dot"
                style={{ backgroundColor: slice.color }}
                aria-hidden="true"
              />
              <span className="donut-legend-name">{slice.name}</span>
            </span>
            <span className="donut-legend-pct tabular-nums">{slice.percent}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}