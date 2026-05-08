import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { IoBarChart } from 'react-icons/io5';
import useNewsData from '../hooks/useNewsData';

export default function NewsCharts() {
  const { allArticles, selectedPieCategory, setSelectedPieCategory } = useNewsData();

  // Calculate distribution
  const distribution = allArticles.reduce((acc, article) => {
    const cat = article.category || 'other';
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {});

  const data = Object.entries(distribution).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
    originalName: name,
  }));

  const COLORS = ['#7c3aed', '#10b981', '#f59e0b', '#06b6d4', '#ec4899', '#8b5cf6'];

  const handlePieClick = (entry) => {
    if (selectedPieCategory === entry.originalName) {
      setSelectedPieCategory(null); // Deselect if clicking same
    } else {
      setSelectedPieCategory(entry.originalName);
    }
  };

  return (
    <div className="glass-card" style={{ padding: 20, height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
          <IoBarChart style={{ color: 'var(--accent-primary)' }} />
          News Distribution
        </h3>
        {selectedPieCategory && (
          <button 
            className="btn-secondary" 
            style={{ padding: '4px 10px', fontSize: 11 }}
            onClick={() => setSelectedPieCategory(null)}
          >
            Clear Filter
          </button>
        )}
      </div>

      <div style={{ height: 280, width: '100%' }}>
        {data.length === 0 ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
            Loading distribution...
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
                onClick={handlePieClick}
                stroke="none"
                style={{ cursor: 'pointer', outline: 'none' }}
              >
                {data.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={COLORS[index % COLORS.length]} 
                    opacity={!selectedPieCategory || selectedPieCategory === entry.originalName ? 1 : 0.3}
                    style={{ transition: 'all 0.3s ease' }}
                  />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  background: 'var(--bg-card)', 
                  border: '1px solid var(--border-color)', 
                  borderRadius: 10,
                  fontSize: 12
                }} 
              />
              <Legend 
                verticalAlign="bottom" 
                height={36}
                formatter={(value) => <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
      
      <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', marginTop: 10 }}>
        Click on a slice to filter articles below
      </p>
    </div>
  );
}
