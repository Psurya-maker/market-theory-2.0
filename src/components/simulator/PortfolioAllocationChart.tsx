import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

interface AllocationItem {
  name: string;
  value: number;
  color: string;
}

interface PortfolioAllocationChartProps {
  data: AllocationItem[];
  totalValue: number;
}

export const PortfolioAllocationChart: React.FC<PortfolioAllocationChartProps> = ({
  data,
  totalValue
}) => {
  return (
    <div className="w-full rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 shadow-sm flex flex-col justify-between">
      <div>
        <h4 className="text-sm font-bold text-slate-900 dark:text-white font-mono uppercase tracking-wider mb-1">
          Asset Allocation
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Simulated Capital Distribution
        </p>
      </div>

      <div className="h-52 w-full my-3">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={3}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const item = payload[0].payload as AllocationItem;
                  const pct = totalValue > 0 ? ((item.value / totalValue) * 100).toFixed(1) : 0;
                  return (
                    <div className="rounded-lg bg-slate-900 text-slate-100 p-2 shadow-xl border border-slate-700 text-xs font-mono">
                      <div className="font-bold">{item.name}</div>
                      <div className="text-emerald-400">₹{item.value.toLocaleString()}</div>
                      <div className="text-slate-400 text-[10px]">{pct}% of portfolio</div>
                    </div>
                  );
                }
                return null;
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Legend list */}
      <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
        {data.map((item, idx) => {
          const pct = totalValue > 0 ? ((item.value / totalValue) * 100).toFixed(1) : 0;
          return (
            <div key={idx} className="flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2 truncate">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="truncate text-slate-700 dark:text-slate-300">{item.name}</span>
              </div>
              <span className="font-semibold text-slate-900 dark:text-white shrink-0 ml-2">
                {pct}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
