interface Props {
  label: string;
  value: string;
  sub?: string;
  highlight?: boolean;
  color?: 'blue' | 'green' | 'red' | 'gray' | 'cyan';
}

const colorMap = {
  blue: 'text-brand-400',
  green: 'text-emerald-400',
  red: 'text-red-400',
  gray: 'text-gray-300',
  cyan: 'text-cyan-400',
};

export default function StatCard({ label, value, sub, highlight, color = 'gray' }: Props) {
  return (
    <div className={`card ${highlight ? 'border-brand-500/30 bg-brand-900/10' : ''}`}>
      <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-2xl font-bold ${colorMap[color]}`}>{value}</p>
      {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
    </div>
  );
}
