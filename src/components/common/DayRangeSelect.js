import React from 'react';
import { TextField, MenuItem } from '@mui/material';

/**
 * DayRangeSelect
 * Reusable select for choosing a time range.
 * Props:
 * - label: string
 * - value: string
 * - onChange: (event) => void
 * - size, fullWidth, ...rest forwarded to TextField
 */
export default function DayRangeSelect({ label = 'Select Day', value, onChange, size = 'small', fullWidth = true, ...rest }) {
  return (
    <TextField
      select
      label={label}
      value={value}
      onChange={onChange}
      fullWidth={fullWidth}
      size={size}
      {...rest}
    >
      <MenuItem value="today">Today</MenuItem>
      <MenuItem value="yesterday">Yesterday</MenuItem>
      <MenuItem value="last7">Last 7 Days</MenuItem>
      <MenuItem value="last30">Last 30 Days</MenuItem>
      <MenuItem value="last180">Last 6 Months</MenuItem>
    </TextField>
  );
}
