import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useTheme } from '../hooks/useTheme';
import { CandidateStatus } from '../types';

interface PipelineChartProps {
    data: { name: CandidateStatus; count: number }[];
}

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-brand-card/80 backdrop-blur-lg border border-white/10 p-3 rounded-lg shadow-lg">
                <p className="font-bold text-brand-text-primary">{`${label}`}</p>
                <p className="text-brand-accent-light">{`Count: ${payload[0].value}`}</p>
            </div>
        );
    }
    return null;
};

const CandidatePipelineChart: React.FC<PipelineChartProps> = ({ data }) => {
    const { activeTheme } = useTheme();
    
    const accentColor = `hsl(${activeTheme.cssVariables['theme-accent']})`;
    const secondaryColor = `hsl(${activeTheme.cssVariables['theme-secondary']})`;
    const textColor = `hsl(${activeTheme.cssVariables['theme-text-secondary']})`;

    return (
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={textColor} strokeOpacity={0.1} />
                <XAxis dataKey="name" stroke={textColor} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke={textColor} fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsla(var(--theme-accent) / 0.1)' }} />
                <Bar dataKey="count" fill={accentColor} radius={[4, 4, 0, 0]} />
            </BarChart>
        </ResponsiveContainer>
    );
};

export default CandidatePipelineChart;