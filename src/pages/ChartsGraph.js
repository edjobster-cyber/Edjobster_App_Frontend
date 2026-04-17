import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import { Box, Typography } from "@mui/material";
import DayRangeSelect from "../components/common/DayRangeSelect";
import { useGetDailyJobsCountQuery } from "../redux/services/jobs/JobServices";

export default function ChartsGraph({ days = 30 }) {
  // Map incoming days to an initial selector value
  const initialRange = useMemo(() => {
    if (days === 0) return 'today';
    if (days === 1) return 'yesterday'
    if (days === 7) return 'last7';
    if (days === 30) return 'last30';
    if (days === 180) return 'last180';
    return 'last30';
  }, [days]);

  const [selectedRange, setSelectedRange] = useState(initialRange);

  const getDaysFromSelection = (selection) => {
    if (selection === 'today') return 0;
    if (selection === 'yesterday') return 1;
    if (selection === 'last7') return 7;
    if (selection === 'last30') return 30;
    if (selection === 'last180') return 180;
    return 30;
  };

  const selectedDays = getDaysFromSelection(selectedRange);

  const { data: apiData, refetch } = useGetDailyJobsCountQuery({ days: selectedDays }); 

  useEffect(() => {
    refetch();
  }, [selectedDays, refetch]);

  const data = apiData?.counts?.map(item => {
    const formatted = (() => {
      try {
        const d = new Date(item.date);
        if (Number.isNaN(d.getTime())) return item.date;
        return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      } catch {
        return item.date;
      }
    })();
    return {
      name: formatted,
      Jobs: item.count,
    };
  }) || [];
  
  const hasNoData = !apiData?.counts?.length || data.every(item => item.Jobs === 0);
    
  return (
    <Box padding="10px">
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <div>
          <h3 style={{ marginLeft: "12px", marginBottom: 0 }}>Daily Published</h3>
          <p style={{ marginLeft: "12px", marginTop: 4, color: "#6b7280", fontSize: 13 }}>Jobs published per day</p>
        </div>
        <Box width={200}>
          <DayRangeSelect
            label="Daily Published"
            value={selectedRange}
            onChange={(e) => setSelectedRange(e.target.value)}
          />
        </Box>
      </Box>
      {hasNoData ? (
        <Box
          sx={{
            height: 320,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px dashed #e5e7eb',
            borderRadius: 1,
            margin: '10px 16px 0 8px'
          }}
        >
          <Typography variant="h6" color="textSecondary">
            No records available
          </Typography>
        </Box>
      ) : (
        <ResponsiveContainer width="100%" height={320}>
          <BarChart
            data={data}
            margin={{
              top: 10,
              right: 16,
              left: 8,
              bottom: 8
            }}
          >
            <CartesianGrid stroke="#e5e7eb" strokeDasharray="4 4" />
            <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 'dataMax + 1']} tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip cursor={{ fill: 'rgba(0,0,0,0.04)' }} placement="top-start"/>
            <Bar dataKey="Jobs" barSize={22} radius={[6, 6, 0, 0]} fill="#22c55e" minPointSize={1} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </Box>
  );
}