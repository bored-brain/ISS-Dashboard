import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';

const COLORS = ['#7c3aed', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

export default function NewsDistributionChart({ articles, onSliceClick, selectedCategory }) {
  // Count articles by category
  const categoryMap = {};
  articles.forEach((a) => {
    categoryMap[a.category] = (categoryMap[a.category] || 0) + 1;
  });

  const data = Object.entries(categoryMap).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
    key: name,
  }));

  if (data.length === 0) {
    return (
      <div
        style={{
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-muted)',
          fontSize: 13,
        }}
      >
        No news data available
      </div>
    );
  }

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 10,
            padding: '10px 14px',
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          <p style={{ fontSize: 14, fontWeight: 600 }}>{payload[0].name}</p>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            {payload[0].value} article{payload[0].value > 1 ? 's' : ''}
          </p>
        </div>
      );
    }
    return null;
  };

  const renderLabel = ({ name, percent }) => {
    if (percent < 0.05) return null;
    return `${(percent * 100).toFixed(0)}%`;
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={3}
          dataKey="value"
          label={renderLabel}
          labelLine={false}
          onClick={(entry) => {
            if (onSliceClick) {
              onSliceClick(entry.key === selectedCategory ? null : entry.key);
            }
          }}
          style={{ cursor: 'pointer', outline: 'none' }}
        >
          {data.map((entry, i) => (
            <Cell
              key={entry.name}
              fill={COLORS[i % COLORS.length]}
              opacity={selectedCategory && entry.key !== selectedCategory ? 0.3 : 1}
              stroke={entry.key === selectedCategory ? '#fff' : 'transparent'}
              strokeWidth={entry.key === selectedCategory ? 2 : 0}
            />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          wrapperStyle={{ fontSize: 12, color: 'var(--text-secondary)' }}
          iconType="circle"
          iconSize={8}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
