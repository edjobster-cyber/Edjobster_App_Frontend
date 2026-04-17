import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';


// @mui
import { useTheme } from '@mui/material/styles';
import { Grid, Container, Typography, Stack, Card, Button, useMediaQuery, Paper, Badge, Box, TextField, MenuItem, InputAdornment, ToggleButtonGroup, ToggleButton, Select, FormControl } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useDashStatsQuery, useDashCardsQuery, useHiringFunnelQuery, useHiresBySourceQuery, useOrderTimelineQuery } from '../redux/dashboard';
// components
import Page from '../components/Page';
// sections
import {
  AppOrderTimeline,
  AppCurrentVisits,
  AppConversionRates,
  AppKpiMiniCards,
} from '../sections/@dashboard/app';
import ChartsGraph from './ChartsGraph';
import ChartsGraphCandidate from './ChartsGraphCandidate';
import LatestInterview from '../components/homePage/InterviewStats/LatestInterview';
import "./Login.css";
import DayRangeSelect from '../components/common/DayRangeSelect';
import { apiUrl } from '../utils/api';
import { showToast } from '../utils/toast';
import { useUpdateCompanyInfoMutation } from '../redux/services/settings/CareerSiteService';
import CompanyDetailsDialog from '../components/common/CompanyDetailsDialog';
import { useLazyCheckFeatureAvailabilityQuery } from '../redux/services/feature/FeatureService';


// ----------------------------------------------------------------------

export default function DashboardApp() {
  useEffect(() => {
    const element = document.getElementById("changer");
    const parentElement = element?.parentElement;
    if (parentElement) {
      // parentElement.style.paddingTop = "90px";
      parentElement.style.maxWidth = "100%";
    }
  }, []);

  // Helper function to format time comparison text
  const formatTimeComparison = (day) => {
    try {
      // Handle both direct day string and nested data structure

      if (day === 0) return 'Yesterday';
      if (day === 1) return 'D-2';
      if (day === 7) return 'Last 7 days';
      if (day === 30) return 'Last 30 days';
      if (day === 180) return 'Last 180 days';

      // If we get here, return a default comparison text
      return 'Period Comparison';
    } catch (error) {
      console.error('Error in formatTimeComparison:', error);
      return 'Period Comparison';
    }
  };

  const userData = JSON.parse(localStorage.getItem("globalUser"))
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();
  const [openCompanyDialog, setOpenCompanyDialog] = useState(false);
  const [companyName] = useState(userData?.company?.name || "");
  const [companyDomain] = useState(userData?.company?.domain || "");
  const [companyLogo] = useState(userData?.company?.logo || "");
  const [companyLogoFile] = useState(null);
  const [companyWebsite] = useState(userData?.company?.website || "");
  const [companyAddress] = useState(userData?.company?.address || "");
  const [companyLandmark] = useState(userData?.company?.landmark || "");
  const [companySector] = useState(userData.company.sector || "")
  const [companyAbout] = useState(userData?.company?.description || "");
  const companyCountry = userData?.company?.country || "";
  const [companyPincode] = useState(userData?.company?.pincode || "");
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedCountryId, setSelectedCountryId] = useState("");
  const [selectedStateId, setSelectedStateId] = useState("");
  const [selectedCityId, setSelectedCityId] = useState("");
  const [selectedDay] = useState('last30');
  // Separate selection for Hiring Pipeline only
  const [pipelineSelectedDay] = useState('last30');
  // Separate selection for Hiring Funnel card only
  const [hiringFunnelSelectedDay, setHiringFunnelSelectedDay] = useState('last30');
  // Separate selection for Hiring KPIs only
  const [kpiSelectedDay, setKpiSelectedDay] = useState('last30');
  // Separate selection for Hires by Source card only
  const [hiresBySourceSelectedDay, setHiresBySourceSelectedDay] = useState('last30');
  // Separate selection for Order Activity timeline only
  const [orderTimelineSelectedDay, setOrderTimelineSelectedDay] = useState('last30');
  const [updateCompanyInfo, updateCompanyInfoState] = useUpdateCompanyInfoMutation();
  const [triggerFeatureCheck, { data: featureData }] = useLazyCheckFeatureAvailabilityQuery();
  

  // helpers to normalize possible API response shapes without nested ternaries or restricted loops
  const extractArray = (json, keys = []) => {
    const foundKey = keys.find((k) => Array.isArray(json?.[k]) || Array.isArray(json?.data?.[k]));
    if (foundKey) {
      if (Array.isArray(json?.[foundKey])) return json[foundKey];
      if (Array.isArray(json?.data?.[foundKey])) return json.data[foundKey];
    }
    if (Array.isArray(json?.data)) return json.data;
    return Array.isArray(json) ? json : [];
  };

  const getDaysFromSelection = (selection) => {
    if (selection === 'today') {
      return 0;
    }
    if (selection === 'yesterday') {
      return 1
    }
    if (selection === 'last7') {
      return 7;
    }
    if (selection === 'last30') {
      return 30;
    }
    if (selection === 'last180') {
      return 180; // 6 months in days
    }
    return 30; // default to 30 days
  };

  const days = getDaysFromSelection(selectedDay);
  const pipelineDays = getDaysFromSelection(pipelineSelectedDay);
  const hiringDays = getDaysFromSelection(hiringFunnelSelectedDay);
  const kpiDays = getDaysFromSelection(kpiSelectedDay);
  const hiresSourceDays = getDaysFromSelection(hiresBySourceSelectedDay);
  const orderDays = getDaysFromSelection(orderTimelineSelectedDay);

  const { data, refetch } = useDashStatsQuery({ days });
  // Independent data source for the Hiring Pipeline section
  const { data: pipelineData, refetch: pipelineRefetch } = useDashStatsQuery({ days: pipelineDays });
  // Hiring KPIs uses its own range
  const { data: dashCardsData, refetch: dashCardsRefetch } = useDashCardsQuery({ days: kpiDays });
  // Hiring Funnel uses its own range
  const { data: hiringFunnelData, refetch: hiringFunnelRefetch } = useHiringFunnelQuery({ days: hiringDays });
  const { data: hiresBySourceData, refetch: hiresBySourceRefetch } = useHiresBySourceQuery({ days: hiresSourceDays });
  const { data: orderTimelineData, refetch: orderTimelineRefetch } = useOrderTimelineQuery({ days: orderDays });
  // const { data: dailyJobsData, refetch: dailyJobsRefetch } = useGetDailyJobsCountQuery();
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('in_progress');
  const handleClick = (value, stage, id) => {
    if (value > 0) {
      navigate('/dashboard/candidates/', { state: { ids: id, status: stage } })
    }
  }

  useEffect(() => {
    refetch();
    // dailyJobsRefetch();
    triggerFeatureCheck("Employer_Branding")
    dashCardsRefetch();
    hiresBySourceRefetch();
    orderTimelineRefetch();
  }, [days, refetch, dashCardsRefetch, hiresBySourceRefetch, orderTimelineRefetch]);

  // Open company details dialog on first login or when company details are needed
  useEffect(() => {
    if (userData?.first_login || userData?.needs_company_details) {
      setOpenCompanyDialog(true);
    }
  }, [userData?.first_login, userData?.needs_company_details]);

  useEffect(() => {
    if (!openCompanyDialog) return;
    (async () => {
      try {
        const res = await fetch(apiUrl.country);
        const json = await res.json();
        const list = extractArray(json, ['countries']);
        setCountries(list);
        if (companyCountry && Array.isArray(list)) {
          const found = list.find((c) => String(c.name).toLowerCase() === String(companyCountry).toLowerCase());
          if (found) setSelectedCountryId(found.id || found.pk || found.value || "");
        }
      } catch (e) {
        console.log(e);
      }
    })();
  }, [openCompanyDialog, companyCountry]);

  useEffect(() => {
    if (!selectedCountryId) { setStates([]); setSelectedStateId(""); setCities([]); setSelectedCityId(""); return; }
    (async () => {
      try {
        const res = await fetch(`${apiUrl.state}${selectedCountryId}`);
        const json = await res.json();
        const list = extractArray(json, ['states']);
        setStates(list);
        setSelectedStateId("");
        setCities([]);
        setSelectedCityId("");
      } catch (e) {
        console.log(e);
      }
    })();
  }, [selectedCountryId]);

  useEffect(() => {
    if (!selectedStateId) { setCities([]); setSelectedCityId(""); return; }
    (async () => {
      try {
        const res = await fetch(`${apiUrl.city}${selectedStateId}`);
        const json = await res.json();
        const list = extractArray(json, ['cities']);
        setCities(list);
        setSelectedCityId("");
      } catch (e) {
        console.log(e);
      }
    })();
  }, [selectedStateId]);

  const handleSaveCompanyDetails = async (formData) => {
    // Use formData from CompanyDetailsDialog if provided, otherwise use component state
    const baseData = {
      company: formData?.companyName || companyName,
      domain: formData?.companyDomain || companyDomain,
      website: formData?.companyWebsite || companyWebsite,
      address: formData?.companyAddress || companyAddress,
      landmark: formData?.companyLandmark || companyLandmark,
      sector: formData?.companySector || companySector,
      description: formData?.companyAbout || companyAbout,
      country_id: formData?.selectedCountryId || selectedCountryId,
      state_id: formData?.selectedStateId || selectedStateId,
      city_id: formData?.selectedCityId || selectedCityId,
      pincode: formData?.companyPincode || companyPincode,
      companyId: userData?.company?.id,
    };

    // If a File was uploaded for logo, send multipart/form-data with binary
    let payload = baseData;
    const logoFile = formData?.logoFile || companyLogoFile;
    const logo = formData?.companyLogo || companyLogo;

    if (logoFile) {
      const form = new FormData();
      Object.entries(baseData).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') form.append(k, v);
      });
      form.append('logo', logoFile);
      payload = form;
    } else if (logo) {
      // Fallback: if only a preview/base64 exists, include it so backend can still process
      payload = { ...baseData, logo };
    }
    try {
      const res = await updateCompanyInfo(payload).unwrap();
      showToast('success', res?.msg || 'Company details saved');
      const updatedUser = { ...userData, first_login: false, needs_company_details: false };

      localStorage.setItem('globalUser', JSON.stringify(updatedUser));
      setOpenCompanyDialog(false);
      // navigate('/dashboard/InstituteSettings/address');
    } catch (e) {
      showToast('error', e?.data?.msg || e?.message || 'Failed to save company details');
    }
  };

  // Refetch pipeline-specific data when its range changes
  useEffect(() => {
    pipelineRefetch();
  }, [pipelineDays, pipelineRefetch]);

  // Refetch hiring funnel when its range changes
  useEffect(() => {
    hiringFunnelRefetch();
  }, [hiringDays, hiringFunnelRefetch]);

  // Refetch KPIs when its range changes
  useEffect(() => {
    dashCardsRefetch();
  }, [kpiDays, dashCardsRefetch]);

  // Refetch hires by source when its range changes
  useEffect(() => {
    hiresBySourceRefetch();
  }, [hiresSourceDays, hiresBySourceRefetch]);

  // Refetch order timeline when its range changes
  useEffect(() => {
    orderTimelineRefetch();
  }, [orderDays, orderTimelineRefetch]);

  // Pipeline-specific aggregates (computed from pipelineData)
  const pipelineStage = pipelineData?.data?.map((e) => ({
    Applied: e.pipeline_stage_stats?.Applied || 0,
    Screening: e.pipeline_stage_stats?.Screening || 0,
    Hired: e.pipeline_stage_stats?.Hired || 0,
    Interview: e.pipeline_stage_stats?.Interview || 0,
    Offered: e.pipeline_stage_stats?.Offered || 0,
    Onboarded: e.pipeline_stage_stats?.Onboarded || 0,
    Shortlisted: e.pipeline_stage_stats?.Shortlisted || 0,
  })) || [];

  const pipelineStageSummedData = pipelineStage.reduce((acc, curr) => {
    Object.keys(curr).forEach(key => {
      acc[key] = (acc[key] || 0) + curr[key];
    });
    return acc;
  }, {});

  const hirnigchartdata = [
    {
      label: 'Applications',
      value: hiringFunnelData?.data?.counts?.applications || 0,
      rate: hiringFunnelData?.data?.rates?.applications ? `${hiringFunnelData.data.rates.applications}%` : '0%'
    },
    {
      label: 'Screening',
      value: hiringFunnelData?.data?.counts?.screening || 0,
      rate: hiringFunnelData?.data?.rates?.screening ? `${hiringFunnelData.data.rates.screening}%` : '0%'
    },
    {
      label: 'Interviews',
      value: hiringFunnelData?.data?.counts?.interviews || 0,
      rate: hiringFunnelData?.data?.rates?.interviews ? `${hiringFunnelData.data.rates.interviews}%` : '0%'
    },
    {
      label: 'Offers',
      value: hiringFunnelData?.data?.counts?.offers || 0,
      rate: hiringFunnelData?.data?.rates?.offers ? `${hiringFunnelData.data.rates.offers}%` : '0%'
    },
    {
      label: 'Hired',
      value: hiringFunnelData?.data?.counts?.hired || 0,
      rate: hiringFunnelData?.data?.rates?.hired ? `${hiringFunnelData.data.rates.hired}%` : '0%'
    }
  ];

  const stages = [
    { name: 'Screening', label: 'Screening', color: '#D7EAFF' },
    { name: 'Shortlisted', label: 'Shortlisted', color: '#FFD0E9' },
    { name: 'Interview', label: 'Interviews', color: '#FFF3B3' },
    { name: 'Offered', label: 'Offered', color: '#CBFFC7' },
    { name: 'Hired', label: 'Hired', color: '#B2E0B2' },
    { name: 'Onboarded', label: 'On Board', color: '#ffb8a9' },
  ];

  const allCount = useMemo(() => {
    return (pipelineData?.data || []).reduce((sum, item) => sum + (item?.no_of_candidates || 0), 0);
  }, [pipelineData]);

  const tabCounts = useMemo(() => ({
    All: allCount,
    Screening: pipelineStageSummedData.Screening || 0,
    Shortlisted: pipelineStageSummedData.Shortlisted || 0,
    Interviews: pipelineStageSummedData.Interview || 0,
    Offered: pipelineStageSummedData.Offered || 0,
    Hired: pipelineStageSummedData.Hired || 0,
    Onboarded: pipelineStageSummedData.Onboarded || 0,
  }), [allCount, pipelineStageSummedData]);

  const filteredJobs = useMemo(() => {
    let rows = pipelineData?.data || [];

    // Filter by search query
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      rows = rows.filter((r) => (r.job_name || '').toLowerCase().includes(q));
    }

    // Filter by active tab (pipeline stage)
    if (activeTab !== 'All') {
      const tabKey = activeTab === 'Interviews' ? 'Interview' : activeTab;
      rows = rows.filter((r) => (r?.pipeline_stage_stats?.[String(tabKey).replace(/ /g, '')] || 0) > 0);
    }

    // Filter by job status
    if (statusFilter && statusFilter !== 'all') {
      rows = rows.filter((r) => {
        // Convert both to lowercase for case-insensitive comparison
        const jobStatus = (r.job_status || '').toLowerCase().replace(/ /g, '_');
        return jobStatus === statusFilter.toLowerCase();
      });
    }

    return rows;
  }, [pipelineData, searchQuery, activeTab, statusFilter]);



  return (
    <Page title="Dashboard | Edjobster" id="changer" style={{ paddingTop: "30px", maxWidth: { lg: "100%" } }}>
      <Container maxWidth="100%" width="100%" display="flex" justifyContent="center">

        <Box padding="10px" display="flex" justifyContent="space-between">
          <Box>
            <Typography variant="h3">Dashboard</Typography>
            <Typography variant="subtitle5">
              Welcome Back! {userData?.account?.first_name} what's happening with your hiring pipeline
            </Typography>
          </Box>
          <Box mt={2} width={200}>
            <DayRangeSelect
              label="Select Day"
              value={kpiSelectedDay}
              onChange={(e) => setKpiSelectedDay(e.target.value)}
            />
          </Box>
        </Box>

        <Box padding="10px">
          <AppKpiMiniCards
            title="Hiring KPIs"
            items={[
              {
                title: 'Active Jobs',
                total: typeof dashCardsData?.data?.active_jobs === 'number' ? dashCardsData.data.active_jobs : 0,
                icon: 'eva:briefcase-fill',
                color: 'primary'
              },
              {
                title: 'New Candidates',
                total: typeof dashCardsData?.data?.new_candidates?.new_candidates === 'number'
                  ? dashCardsData.data.new_candidates.new_candidates
                  : 0,
                percentage: typeof dashCardsData?.data?.new_candidates?.difference_percentage === 'number'
                  ? dashCardsData.data.new_candidates.difference_percentage
                  : 0,
                time: formatTimeComparison(dashCardsData?.data?.day),
                icon: 'eva:person-add-fill',
                color: 'info'
              },
              {
                title: 'Offer Acceptance',
                total: typeof dashCardsData?.data?.offer_acceptance?.offer_acceptance === 'number'
                  ? `${dashCardsData.data.offer_acceptance.offer_acceptance}%`
                  : '0%',
                percentage: typeof dashCardsData?.data?.offer_acceptance?.difference_percentage === 'number'
                  ? dashCardsData.data.offer_acceptance.difference_percentage
                  : 0,
                time: formatTimeComparison(dashCardsData?.data?.day),
                icon: 'eva:trending-up-fill',
                color: 'info'
              },
              {
                title: 'Time to Hire',
                total: typeof dashCardsData?.data?.time_to_hire_days?.time_to_hire_days === 'number'
                  ? `${dashCardsData.data.time_to_hire_days.time_to_hire_days} Days`
                  : 'N/A',
                percentage: typeof dashCardsData?.data?.time_to_hire_days?.difference_percentage === 'number'
                  ? dashCardsData.data.time_to_hire_days.difference_percentage
                  : 0,
                time: formatTimeComparison(dashCardsData?.data?.day),
                icon: 'eva:clock-outline',
                color: 'info'
              },
            ]}
          />
        </Box>

        <Card sx={{ display: "flex", alignItems: "center", flexDirection: "column", p: 3 }}>
          <Box width="100%" display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h5">Hiring Pipeline</Typography>
            <Box mt={1} width={200}>
              {/* <DayRangeSelect
                label="Pipeline Range"s
                value={pipelineSelectedDay}
                onChange={(e) => setPipelineSelectedDay(e.target.value)}
              /> */}
            </Box>
          </Box>
          <Box width="100%" display="flex" alignItems="center" justifyContent="space-between" flexWrap="wrap" mt={2} mb={1}>
            <Stack direction="row" spacing={1} flexWrap="wrap">
              <TextField
                placeholder="Search Job"
                size="small"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  )
                }}
                sx={{ width: 300 }}
              />
              <FormControl size="small">
                <Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  displayEmpty
                  sx={{ minWidth: 140 }}
                >
                  <MenuItem value="in_progress">In Progress</MenuItem>
                  <MenuItem value="filled">Filled</MenuItem>
                  <MenuItem value="on_hold">On Hold</MenuItem>
                  <MenuItem value="closed">Closed</MenuItem>
                </Select>
              </FormControl>
            </Stack>
            <ToggleButtonGroup
              value={activeTab}
              exclusive
              onChange={(e, v) => v && setActiveTab(v)}
              size="small"
              sx={{ flexWrap: "wrap", display: "flex" }}
            >
              <ToggleButton value="All">All ({tabCounts.All})</ToggleButton>
              <ToggleButton value="Screening">Screening ({tabCounts.Screening})</ToggleButton>
              <ToggleButton value="Shortlisted">Shortlisted ({tabCounts.Shortlisted})</ToggleButton>
              <ToggleButton value="Interviews">Interviews ({tabCounts.Interviews})</ToggleButton>
              <ToggleButton value="Offered">Offered ({tabCounts.Offered})</ToggleButton>
              <ToggleButton value="Hired">Hired ({tabCounts.Hired})</ToggleButton>
              <ToggleButton value="Onboarded">Onboarded ({tabCounts.Onboarded})</ToggleButton>
            </ToggleButtonGroup>
          </Box>
          <Card spacing={2} sx={{ padding: '10px', margin: 'auto', height: '525px', width: "100%" }}>
            <Grid container spacing={1} alignItems="center" justifyContent={isMobile ? 'center' : 'flex-start'}>
              <Grid item xs={12} sm={2} sx={{ display: 'flex', justifyContent: 'center' }}>
                <Typography variant="subtitle1">JOBS ({pipelineData?.data?.length})</Typography>
              </Grid>
              {stages.map((stage, index) => (
                <Grid item xs={4} sm={1.5} key={index}>
                  <Paper elevation={1} sx={{ backgroundColor: stage.color, textAlign: 'center', padding: '8px' }}>
                    <Typography variant="body2">{stage.label}</Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
            <div className='grid-scroller' style={{ maxHeight: '400px', overflowY: 'auto' }}>
              <Stack>
                {filteredJobs.map((item) => (
                  <Paper key={item.job_id} sx={{ padding: '12px', borderRadius: '12px', borderBottom: '1px solid #eee' }}>
                    <Grid container alignItems="center">
                      <Grid item xs={12} sm={2} sx={{ textAlign: 'left' }}>
                        <Button variant="text" sx={{ width: '88% !important', justifyContent: 'flex-start', p: "0px" }} onClick={() => navigate(`/dashboard/candidate/jobDetails/${item.job_id}`)}>
                          <Typography noWrap variant="body2" sx={{ overflow: 'hidden', textAlign: 'left', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {item.job_name}
                          </Typography>
                          <Typography variant="body2">&nbsp;({item.no_of_candidates})</Typography>
                        </Button>
                      </Grid>
                      {stages.map((stage, index) => (
                        <Grid item xs={4} sm={1.5} key={index} sx={{ textAlign: 'center' }}>
                          <Badge color="primary">
                            <Button
                              variant="outlined"
                              fullWidth
                              onClick={() => handleClick(item.pipeline_stage_stats[stage.name.replace(/ /g, '')], stage.name, item.job_id)}
                              sx={{ borderColor: stage.color, borderWidth: '2px', color: "#1E3A8A", backgroundColor: item.pipeline_stage_stats[stage.name.replace(/ /g, '')] > 0 ? stage.color : "" }}
                            >
                              {item.pipeline_stage_stats[stage.name.replace(/ /g, '')] || 0}
                            </Button>
                          </Badge>
                        </Grid>
                      ))}
                    </Grid>
                  </Paper>
                ))}

                {(!data || !data.data || data.data.length === 0 || filteredJobs.length === 0) && (
                  <>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Typography variant="h6" color="textSecondary">
                        No records available
                      </Typography>
                    </Box>
                    <Stack justifyContent="center" alignItems="center" sx={{ marginTop: '50px' }}>
                      <Button variant="contained" onClick={() => navigate('/dashboard/jobs/create-job')}>Create New Job</Button>
                    </Stack>
                  </>
                )}
              </Stack>
            </div>
          </Card>
        </Card>

        <Grid container spacing={2} sx={{ py: 1 }}>
          <Grid item xs={12} md={6}>
            <Card sx={{ height: "100%", p: 2 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="h6">Hiring Funnel</Typography>
                <Box width={200}>
                  <DayRangeSelect
                    label="Funnel Range"
                    value={hiringFunnelSelectedDay}
                    onChange={(e) => setHiringFunnelSelectedDay(e.target.value)}
                  />
                </Box>
              </Box>
              <AppConversionRates
                title=" "
                chartData={hirnigchartdata}
              />
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card sx={{ height: "100%", p: 2 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="h6">Hires by Source</Typography>
                <Box width={200}>
                  <DayRangeSelect
                    label="Source Range"
                    value={hiresBySourceSelectedDay}
                    onChange={(e) => setHiresBySourceSelectedDay(e.target.value)}
                  />
                </Box>
              </Box>
              <AppCurrentVisits
                title=" "
                chartData={hiresBySourceData?.data?.by_source?.map(source => ({
                  label: source.label,
                  value: source.count
                })) || []}
                chartColors={[
                  theme.palette.primary.main,
                  theme.palette.chart.blue[0],
                  theme.palette.chart.violet[0],
                  theme.palette.chart.yellow[0],
                  theme.palette.chart.red[0],
                ]}
              />
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card sx={{ height: "100%" }}>
              <ChartsGraph days={getDaysFromSelection(selectedDay)} />
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card sx={{ height: "100%" }}>
              <ChartsGraphCandidate days={getDaysFromSelection(selectedDay)} />
            </Card>
          </Grid>
        </Grid>

        <Grid container spacing={2} sx={{ py: 1 }}>
          <Grid item xs={12} md={8}>
            <LatestInterview days={getDaysFromSelection(selectedDay)} />
          </Grid>
          <Grid item xs={12} md={4}>
            <Card sx={{ p: 2, height: "100%" }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="h6">Activity Log</Typography>
                <Box width={200}>
                  <DayRangeSelect
                    label="Activity Range"
                    value={orderTimelineSelectedDay}
                    onChange={(e) => setOrderTimelineSelectedDay(e.target.value)}
                  />
                </Box>
              </Box>
              {
                orderTimelineData?.results.length === 0 ?
                  <Box sx={{ p: 3, textAlign: 'center', color: 'text.secondary' }}>
                    <Typography variant="body2" color="textSecondary">
                      No records available
                    </Typography>
                  </Box>
                  :

                  <AppOrderTimeline
                    title=" "
                    subheader="Key milestones and various events"
                    list={orderTimelineData?.results?.map((activity) => {
                      let title = activity.title;
                      let subtitle = activity.description || '';
                      const date = activity.activity_date ? new Date(activity.activity_date) : new Date();

                      if (activity.title === 'Candidate Created') {
                        title = `Candidates Applied`;
                      }

                      // Customize the display based on activity type
                      if (activity.activity_type === 'JOB_CREATED') {
                        subtitle = `${activity.job?.dynamic_job_data?.["Create Job"]?.title} position opened`;
                      } else if (activity.activity_type === 'CANDIDATE_CREATED') {
                        subtitle = `New application received`;
                      } else if (activity.activity_type === 'INTERVIEW_SCHEDULED') {
                        subtitle = `With: ${activity.candidate?.name || 'Candidate'}`;
                      } else if (activity.status_change?.pipeline_stage_status) {
                        subtitle = activity.status_change.pipeline_stage_status;
                      }

                      return {
                        id: activity.id,
                        title,
                        subtitle,
                        date: date.toLocaleString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        }),
                        type: activity.type
                      };
                    }) || []}
                  />
              }
            </Card>
          </Grid>
          {/* <Grid item xs={12}>
            <TodosTasksCard
              tasks={[
                { title: 'Review applications for Software Engineer position', priority: 'HIGH', due: 'Today', owner: 'You', status: 'Done' },
                { title: 'Call reference for Mike Chen', priority: 'MEDIUM', due: 'Jan 17', owner: 'HR Team', status: 'Done' },
                { title: 'Send offer letter to Emily Rodriguez', priority: 'HIGH', due: 'Jan 18', owner: 'You', status: 'Done' },
              ]}
            />
          </Grid> */}
        </Grid>
      </Container >

      {/* Company Details Dialog */}
      <CompanyDetailsDialog
        open={openCompanyDialog}
        // onClose={() => setOpenCompanyDialog(false)}
        initialData={{
          name: companyName,
          domain: companyDomain,
          logo: companyLogo,
          website: companyWebsite,
          address: companyAddress,
          landmark: companyLandmark,
          sector: companySector,
          description: companyAbout,
          country: selectedCountryId,
          state: selectedStateId,
          city: selectedCityId,
          pincode: companyPincode,
        }}
        countries={Array.isArray(countries) ? countries : []}
        states={Array.isArray(states) ? states : []}
        cities={Array.isArray(cities) ? cities : []}
        onSave={handleSaveCompanyDetails}
        featureData={featureData}
        isLoading={updateCompanyInfoState?.isLoading || false}
        onCountryChange={(countryId) => {
          setSelectedCountryId(countryId);
          setSelectedStateId('');
          setSelectedCityId('');
        }}
        onStateChange={(stateId) => {
          setSelectedStateId(stateId);
          setSelectedCityId('');
        }}
      />
    </Page >
  );
}
