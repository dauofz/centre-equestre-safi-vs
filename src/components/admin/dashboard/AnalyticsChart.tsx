import React from 'react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Bar,
  ComposedChart,
  Line,
  Legend,
  Area
} from 'recharts';

interface AnalyticsChartProps {
  data: any[];
  view: 'finance' | 'activity' | 'riders' | 'horses' | 'stocks' | 'exploitation';
}

export const AnalyticsChart: React.FC<AnalyticsChartProps> = ({ data, view }) => {
  return (
    <ResponsiveContainer width="99%" height="100%">
      <ComposedChart data={data} margin={{ top: 20, right: 30, left: 10, bottom: 90 }}>
        <CartesianGrid strokeDasharray="8 8" vertical={false} stroke="#F0F0F0" />
        <XAxis
          dataKey="month"
          axisLine={false}
          tickLine={false}
          tick={{ fill: '#A0A0A0', fontSize: 10, fontWeight: '900' }}
          dy={20}
          interval={0}
          angle={-35}
          textAnchor="end"
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fill: '#A0A0A0', fontSize: 10, fontWeight: '900' }}
          tickFormatter={(value) => value >= 1000 ? `${(value/1000).toFixed(1)}k` : value}
        />
        <Tooltip
          cursor={{ fill: '#F8F8F8' }}
          contentStyle={{
            borderRadius: '24px',
            border: 'none',
            boxShadow: '0 25px 50px rgba(0,0,0,0.1)',
            padding: '16px',
            zIndex: 100
          }}
        />
        <Legend
          verticalAlign="top"
          align="right"
          height={70}
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ paddingBottom: '30px' }}
        />

        {view === 'finance' && [
          <Bar key="rev" name="Recettes" dataKey="revenue" fill="#1B3022" radius={[4, 4, 0, 0]} barSize={28} />,   
          <Bar key="exp" name="Dépenses" dataKey="expenses" fill="#C5A059" radius={[4, 4, 0, 0]} barSize={28} opacity={0.6} />,
          <Line key="net" name="Solde net" type="monotone" dataKey="net" stroke="#8B9D67" strokeWidth={4} dot={{ r: 6, fill: '#8B9D67', strokeWidth: 3, stroke: '#FFF' }} />
        ]}
        {view === 'activity' && [
          <Area key="plan" name="Séances planifiées" type="monotone" dataKey="planned" fill="#1B3022" fillOpacity={0.1} stroke="#1B3022" strokeWidth={3} />,
          <Bar key="real" name="Réalisées" dataKey="realized" fill="#C5A059" radius={[4, 4, 0, 0]} barSize={24} /> 
        ]}
        {view === 'riders' && [
          <Bar key="insc" name="Inscriptions" dataKey="inscriptions" fill="#1B3022" radius={[4, 4, 0, 0]} barSize={28} />,
          <Line key="abs" name="Absences" type="step" dataKey="absences" stroke="#f43f5e" strokeWidth={3} dot={{ r: 4, fill: '#f43f5e' }} />
        ]}
        {view === 'horses' && [
          <Bar key="unav" name="Indisponibles" dataKey="unavailable" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={24} />,
          <Bar key="rest" name="En repos" dataKey="resting" fill="#C5A059" radius={[4, 4, 0, 0]} barSize={24} />,  
          <Line key="heal" name="Alertes santé" type="monotone" dataKey="healthAlerts" stroke="#1B3022" strokeWidth={3} />
        ]}
        {view === 'stocks' && [
          <Bar key="ent" name="Entrées" dataKey="stockEntries" fill="#1B3022" radius={[4, 4, 0, 0]} barSize={24} />,
          <Bar key="exit" name="Sorties" dataKey="stockExits" fill="#C5A059" radius={[4, 4, 0, 0]} barSize={24} />,
          <Line key="crit" name="Stock critique" type="monotone" dataKey="criticalStock" stroke="#f43f5e" strokeWidth={3} />
        ]}
        {view === 'exploitation' && [
          <Area key="occ" name="Taux d'occupation (%)" type="monotone" dataKey="occupation" fill="#C5A059" fillOpacity={0.1} stroke="#C5A059" strokeWidth={3} />,
          <Line key="vol" name="Volume d'activité" type="monotone" dataKey="volume" stroke="#1B3022" strokeWidth={3} />
        ]}
      </ComposedChart>
    </ResponsiveContainer>
  );
};
