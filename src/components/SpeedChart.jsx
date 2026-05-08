import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';

export default function SpeedChart({ speeds, mini = false }) {
  if (!speeds || speeds.length === 0) {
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
        Collecting speed data...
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
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>
            {payload[0].payload.time}
          </p>
          <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--accent-primary)' }}>
            {payload[0].value.toLocaleString()} km/h
          </p>
        </div>
      );
    }
    return null;
  };

  if (mini) {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={speeds}>
          <defs>
            <linearGradient id="speedGradientMini" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="speed"
            stroke="#06b6d4"
            strokeWidth={2}
            fill="url(#speedGradientMini)"
            dot={false}
          />
          <Tooltip content={<CustomTooltip />} />
        </AreaChart>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={speeds}>
        <defs>
          <linearGradient id="speedGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
        <XAxis
          dataKey="time"
          tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
          axisLine={{ stroke: 'var(--border-color)' }}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
          axisLine={{ stroke: 'var(--border-color)' }}
          tickLine={false}
          tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
        />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="speed"
          stroke="#7c3aed"
          strokeWidth={2.5}
          fill="url(#speedGradient)"
          dot={{ fill: '#7c3aed', r: 3, strokeWidth: 0 }}
          activeDot={{ r: 6, fill: '#7c3aed', stroke: 'white', strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
