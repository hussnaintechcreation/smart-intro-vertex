import React from 'react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts';
import { useTheme } from '../hooks/useTheme';

interface CompetencyRadarChartProps {
    data: { name: string; score: number }[];
}

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-brand-card/80 backdrop-blur-lg border border-white/10 p-3 rounded-lg shadow-lg">
                <p className="font-bold text-brand-text-primary">{`${label}`}</p>
                <p className="text-brand-accent-light">{`Score: ${payload[0].value}`}</p>
            </div>
        );
    }
    return null;
};


const CompetencyRadarChart: React.FC<CompetencyRadarChartProps> = ({ data }) => {
    const { activeTheme } = useTheme();
    
    const accentColor = `hsl(${activeTheme.cssVariables['theme-accent']})`;
    const textColor = `hsl(${activeTheme.cssVariables['theme-text-primary']})`;
    const secondaryTextColor = `hsl(${activeTheme.cssVariables['theme-text-secondary']})`;

    return (
        <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
                <PolarGrid stroke={secondaryTextColor} strokeOpacity={0.3}/>
                <PolarAngleAxis dataKey="name" stroke={textColor} tick={{ fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke={secondaryTextColor} strokeOpacity={0.5} tick={false} axisLine={false} />
                <Radar 
                    name="Score" 
                    dataKey="score" 
                    stroke={accentColor} 
                    fill={accentColor} 
                    fillOpacity={0.6} 
                />
                <Tooltip content={<CustomTooltip />} />
            </RadarChart>
        </ResponsiveContainer>
    );
};

export default CompetencyRadarChart;