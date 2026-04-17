import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Stack,
  TextField,
  Typography,
  Button,
  Select,
  MenuItem,
  FormControl,
  Box,
  List,
  ListItem,
  ListItemAvatar,
  Avatar,
  ListItemText,
  Chip,
  InputAdornment
} from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import Iconify from '../../Iconify';
import { useGetInterviewLatestQuery } from '../../../redux/services/interview/InterviewServices';

function LatestInterview({ days = 30 }) {
  const navigate = useNavigate();
  const { data, refetch } = useGetInterviewLatestQuery();

  useEffect(() => {
    refetch();
  }, [days, refetch]);


  const interviewData = data?.data || [];

  const [query, setQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('today'); // all | upcoming | today | past

  const getInterviewDateTime = (row) => {
    try {
      const info = row?.dynamic_interview_data?.schedule || {};
      const dateStr = info?.date || row?.date;
      const timeStr = info?.time || row?.time;
      if (!dateStr && !timeStr) return null;
      if (dateStr && timeStr) {
        // Attempt ISO assemble to avoid locale ambiguity
        const iso = `${dateStr}T${String(timeStr).length === 5 ? timeStr : `${timeStr}`}`;
        const d = new Date(iso);
        if (!(d.getTime())) return d;
      }
      const dOnly = new Date(dateStr || new Date());
      return (dOnly.getTime()) ? dOnly : null;
    } catch {
      return null;
    }
  };

  const getCandidateDisplayName = (row) => {
    const basicInfo = row?.dynamic_interview_data?.basic_info || {};
    const source = basicInfo?.candidate ?? row?.candidate;
    if (Array.isArray(source)) {
      if (source.length === 0) return '';
      return source
        .map((c) => (typeof c === 'object' ? (c?.name ?? '') : String(c)))
        .filter(Boolean)
        .join(', ');
    }
    if (source && typeof source === 'object') {
      return source?.name || '';
    }
    return row?.candidate_name || row?.dynamic_interview_data?.["Interview Information"]?.candidate?.name || '';
  };

  const filtered = useMemo(() => {
    const q = (query || '').toLowerCase();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const bySearch = (interviewData || []).filter((row) => {
      if (!q) return true;
      const info = row?.dynamic_interview_data?.["Interview Information"] || {};
      const interviewBasicInfo = row.dynamic_interview_data?.basic_info || {};
      const interviewSchedule = row.dynamic_interview_data?.schedule || {};

      const candidate = getCandidateDisplayName(row);
      const job = interviewBasicInfo?.job?.name;
      const company = row?.company__name || info?.company?.name;
      const date = interviewSchedule?.date;
      const type = interviewBasicInfo?.interviewBasicInfo;
      const haystack = [candidate, job, company, date, type]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    return bySearch.filter((row) => {
      if (dateFilter === 'all') return true;
      const dt = getInterviewDateTime(row);
      if (!dt) return true; // keep items with unknown date
      if (dateFilter === 'past') return dt < startOfToday; // strictly before today
      if (dateFilter === 'today') return dt >= startOfToday && dt <= endOfToday; // within today
      if (dateFilter === 'upcoming') return dt > endOfToday; // strictly after today
      return true;
    });
  }, [interviewData, query, dateFilter]);

  const formatDate = (inputDate) => {
    if (!inputDate) return '';
    const d = new Date(inputDate);
    if (Number.isNaN(d.getTime())) return String(inputDate);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
  };

  const formatTime = (t) => {
    if (!t) return '';
    try {
      const [h, m] = String(t).split(':');
      const date = new Date();
      date.setHours(Number(h), Number(m || 0), 0, 0);
      return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    } catch {
      return t;
    }
  };

  const statusColor = (status) => {
    const s = String(status || '').toLowerCase();
    if (s === 'completed') return 'success';
    if (s === 'cancelled' || s === 'canceled') return 'error';
    if (s === 'rescheduled') return 'warning';
    return 'info';
  };

  const getTypeIcon = (type) => {
    const t = String(type || '').toLowerCase();
    if (t.includes('telephonic') || t.includes('phone') || t.includes('telephone')) return 'mdi:phone';
    if (t.includes('video') || t.includes('virtual')) return 'mdi:video-outline';
    if (t.includes('in person') || t.includes('in-person') || t.includes('onsite') || t.includes('on site')) return 'mdi:account-outline';
    return 'mdi:calendar-clock';
  };

  return (
    <Card sx={{ p: 2, height: { xs: 'auto', md: '550px' } }}>
      <Stack
        direction="row"
        spacing={2}
        alignItems="center"
        justifyContent="space-between"
        flexWrap={{ xs: "wrap", sm: "nowrap" }}
        sx={{ width: "100%" }}
      >
        <Typography variant="h6" flexWrap="nowrap">Recent Interviews</Typography>

        <Stack direction="row" spacing={1} alignItems="center" sx={{ width: { xs: '100%', md: 'auto' }, marginLeft: { xs: '0 !important', md: { xs: '0 !important', md: 'auto' } }, flexWrap: 'wrap', rowGap: 1 }}>
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <Select value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} displayEmpty>
              <MenuItem value="all">All</MenuItem>
              <MenuItem value="upcoming">Upcoming</MenuItem>
              <MenuItem value="today">Today</MenuItem>
              <MenuItem value="past">Past</MenuItem>
            </Select>
          </FormControl>
          <TextField
            size="small"
            placeholder="Search interviews..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            sx={{ width: 360 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Iconify icon="eva:search-outline" width={18} />
                </InputAdornment>
              ),
            }}
          />

          <Button variant="contained" onClick={() => navigate('/dashboard/NewInterview')} startIcon={<Iconify icon="eva:plus-fill" width={18} />}>
            Schedule
          </Button>
        </Stack>
      </Stack>

      <Box sx={{ mt: 2, minHeight: 300 }}>
        {filtered.length === 0 ? (
          <Stack alignItems="center" justifyContent="center" sx={{ height: 300, textAlign: 'center' }}>
            <CalendarMonthIcon sx={{ width: 48, height: 48, color: 'text.disabled', mb: 1.5 }} />
            <Typography variant="body2" color="text.secondary">
              No interviews found
            </Typography>
          </Stack>
        ) : (
          <List disablePadding>
            {filtered?.slice(0, 8).map((row, idx) => (
              <ListItem key={row?.id ?? idx} divider
              // secondaryAction={
              //   <IconButton edge="end">
              //     <Iconify icon="eva:more-horizontal-fill" />
              //   </IconButton>
              // }
              >
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: '#e5f0ff', color: '#2563eb' }}>
                    <Iconify icon={getTypeIcon(row?.dynamic_interview_data?.basic_info?.interview_type)} width={20} />
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography variant="subtitle1" sx={{ mr: 1 }}>
                        {getCandidateDisplayName(row) || '—'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Iconify icon="eva:calendar-outline" width={16} sx={{ mr: 0.5 }} />
                        {formatDate(row?.dynamic_interview_data?.schedule?.date)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Iconify icon="eva:clock-outline" width={16} sx={{ mr: 0.5 }} />
                        {formatTime(row?.dynamic_interview_data?.schedule?.time)}
                      </Typography>
                      <Chip size="small" label={row?.status || 'Scheduled'} color={statusColor(row?.status)} variant="soft" sx={{ ml: 1 }} />
                    </Stack>
                  }
                  secondary={
                    <Typography variant="body2" color="text.secondary">
                      {row?.dynamic_interview_data?.basic_info?.job?.name || '—'}
                    </Typography>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}
      </Box>
    </Card>
  )
}

export default LatestInterview