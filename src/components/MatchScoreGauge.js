 import React from 'react'
 
 const clamp = (value, min, max) => Math.min(Math.max(value ?? 0, min), max);
 
 const MatchScoreGauge = ({ value = 0, size = 80, strokeWidth = 12, label = 'MATCH', labelSize }) => {
    const percentage = clamp(Number(value), 0, 100);
    const radius = (size - strokeWidth) / 2;
    const circumference = Math.PI * radius; // semicircle length
    const progress = (percentage / 100) * circumference;

    const centerX = size / 2;
    const centerY = size / 2;
     const textSize = Math.max(10, Math.round(size * 0.2));
    const computedLabelSize = labelSize ?? Math.max(10, Math.round(size * 0.28));

    // Arc path for semicircle from 180deg to 0deg
    const startX = centerX - radius;
    const startY = centerY;
    const endX = centerX + radius;
    const endY = centerY;

    const getStrokeColor = (pct) => {
        if (pct < 50) return '#ef4444'; // red-500
        if (pct < 75) return '#f59e0b'; // amber-500
        return '#22c55e'; // green-500
    };

    return (
         <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
             <svg width={size} height={size / 2} viewBox={`0 0 ${size} ${size / 2}`}>
                {/* Background arc */}
                <path
                    d={`M ${startX} ${startY} A ${radius} ${radius} 0 0 1 ${endX} ${endY}`}
                    fill="none"
                    stroke="#e5e7eb"
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                />
                {/* Progress arc */}
                <path
                    d={`M ${startX} ${startY} A ${radius} ${radius} 0 0 1 ${endX} ${endY}`}
                    fill="none"
                    stroke={getStrokeColor(percentage)}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeDasharray={`${progress} ${circumference}`}
                />
                {/* Percentage text */}
                 <text x="50%" y={centerY - strokeWidth / 2} dominantBaseline="middle" textAnchor="middle" style={{ fontSize: '11px', fontWeight: 700, fill: '#111827' }}>
                    {`${Math.round(percentage)}%`}
                </text>
            </svg>
            <div style={{ fontWeight: 300, marginBottom: 1, fontSize: '10px' }}>{label}</div>
        </div>
    );
};

export default MatchScoreGauge;


