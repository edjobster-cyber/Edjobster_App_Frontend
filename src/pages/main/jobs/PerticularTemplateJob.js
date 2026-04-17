import React, { useEffect, useState } from 'react';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import 'react-quill/dist/quill.snow.css';
import { Link as RouterLink, useParams, useNavigate, useLocation } from 'react-router-dom';
import { CardContent, Card, Grid, Divider, Box, Menu, MenuItem, Tooltip, CircularProgress, Container, useTheme, useMediaQuery, Paper } from '@mui/material';
import { ArrowBack, MoreVert, Person, Work } from '@mui/icons-material';
import { useGetTemplateJobDetailsQuery } from '../../../redux/services/jobs/JobListService';
import { useGetModulesTypesDetailsQuery } from '../../../redux/services/settings/ModuleService';
import CustomTooltip from '../../../components/CustomTooltip';


const PerticularTemplateJob = (props) => {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const viewJobType = searchParams.get('viewJob');
  const { id } = useParams()

  const [loading, setLoading] = useState(true);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { data: templateJobData, refetch: templateJobRefetch } = useGetTemplateJobDetailsQuery(id);
  const { data: moduleData, refetch: moduleRefetch, isLoading: moduleDataLoading } = useGetModulesTypesDetailsQuery("job_opening");


  const [textValue, setTextValue] = useState({
    id: '',
    title: '',
    vacancies: '',
    department: '',
    owner: '',
    assesment: '',
    webform: '',
    webform_name: '',
    member_ids: [],
    member_names: [],
    type: '',
    nature: '',
    education: '',
    speciality: '',
    exp_min: '',
    exp_max: '',
    salary_min: '',
    salary_max: '',
    currency: '',
    salary_type: '',
    state: '',
    state_name: '',
    city: '',
    description: '',
    job_boards: '',
    pipeline: '',
    active: '',
    assesment_name: '',
    education_names: '',
    pipeline_name: '',
    owner_name: '',
    department_name: '',
    city_name: '',
  });
  const [anchorElActions, setAnchorElActions] = React.useState(null);

  useEffect(() => {
    if (templateJobData) {
      setTimeout(() => {
        setLoading(false); // Set loading to false when data is available
      }, 500);
    }
  }, [templateJobData]);

  const actionItems = [
    { label: 'Publish Templates Job', action: () => navigate(`/dashboard/jobs/create-job`, { state: { editJobType: 'templateJob', templateJobId: id } }) },
  ];

  const handleOpenActionsMenu = (event) => {
    setAnchorElActions(event.currentTarget);
  };
  const handleCloseActionsMenu = () => {
    setAnchorElActions(null);
  };

  useEffect(() => {
    if (id) {
      templateJobRefetch();
      moduleRefetch()
    }
  }, [id, viewJobType, templateJobRefetch, moduleRefetch]);

  useEffect(() => {
    const data = templateJobData?.data
    const dynamicData = templateJobData?.data?.dynamic_job_data?.['Create Job']

    if (data) {
      setTextValue({
        id,
        title: dynamicData.title || '',
        vacancies: dynamicData.vacancies || '',
        department: data.department_name || '',
        owner: data.owner ? `${data.owner.first_name} ${data.owner.last_name}` : '',
        assesment: data.assesment?.id || '',
        webform: data.webform?.id || '',
        webform_name: data.webform?.name || '',
        member_ids: data.members?.map((x) => x.first_name) || [],
        member_names: data.members?.map((x) => x) || [],
        type: dynamicData.type || '',
        nature: dynamicData.nature || '',
        education: dynamicData.educations || '',
        speciality: dynamicData.speciality || '',
        exp_min: dynamicData.exp_min || '',
        exp_max: dynamicData.exp_max || '',
        salary_min: dynamicData.salary_min || '',
        salary_max: dynamicData.salary_max || '',
        currency: dynamicData.currency || '',
        salary_type: dynamicData.salary_type || '',
        state: data.state?.id || '',
        state_name: data.state?.name || '',
        city: data.city || '',
        description: dynamicData.description || '',
        job_boards: data.job_boards || '',
        pipeline: data.pipeline?.id || '',
        active: data.active || '',
        assesment_name: data.assesment?.name || '',
        education_names: data.educations || '',
        pipeline_name: data.pipeline?.name || '',
        owner_name: `${data.owner_name}` || '',
        department_name: data.department?.name || '',
        city_name: data.city?.name || '',
      });
    }
  }, [viewJobType, templateJobData, id]);

  if (loading) {
    return (
      <Container sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'grey.50' }}>
      {/* Header */}
      <AppBar
        position="sticky"
        sx={{ top: '65px' }}
        style={{ backgroundColor: "transparent", boxShadow: "none" }}
      >
        <Paper elevation={1} sx={{ marginBottom: "15px" }}>
          <Toolbar>
            <IconButton edge="start" onClick={() => window.history.back()}>
              <ArrowBack />
            </IconButton>
            <Box sx={{ flex: 1, ml: 2 }}>
              <Typography variant="h5" fontWeight="bold">
                {textValue.title || '-'}
              </Typography>
            </Box>

            <Box sx={{
              display: 'flex',
              gap: 2,
              flexWrap: 'wrap',
              justifyContent: isMobile ? 'center' : 'flex-end',
              // mb: 3
            }}>
              <CustomTooltip text="Publish Template Job"  >
                <IconButton
                  color="success"
                  sx={{
                    bgcolor: '#3366ff',
                    color: 'white',
                    '&:hover': { bgcolor: '#2952cc' }
                  }}
                  onClick={() => {
                    navigate(`/dashboard/jobs/create-job`, { state: { editJobType: 'templateJob', templateJobId: id } })
                  }
                  }
                >
                  <Work />
                </IconButton>
              </CustomTooltip>
            </Box>
            <IconButton onClick={handleOpenActionsMenu}>
              <MoreVert />
            </IconButton>
            <Menu
              anchorEl={anchorElActions}
              open={Boolean(anchorElActions)}
              onClose={handleCloseActionsMenu}
            >
              {actionItems.map((item) => (
                <MenuItem key={item.label} onClick={item.action}>
                  {item.label}
                </MenuItem>
              ))}
            </Menu>
          </Toolbar>
        </Paper>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 3, mt: 3 }}>
        <div id="overview-section">
          <Card elevation={2} sx={{ mb: 3 }}>
            <CardContent>
              <div>
                {moduleData?.data?.map((module, moduleIndex) =>
                  module.form?.map((section, sectionIndex) => (
                    <div id={`${section.label}-section`} key={`${moduleIndex}-${sectionIndex}`}>
                      <Card elevation={2} sx={{ mb: 3 }}>
                        <CardContent>
                          <Typography variant="h6" gutterBottom color="primary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Person /> {section.label}
                          </Typography>
                          <Divider sx={{ mb: 2 }} />
                          <Grid container spacing={3}>
                            {section.fields?.map((field, fieldIndex) => (
                              <Grid
                                item
                                xs={12}
                                sm={field.name === "description" ? 12 : 6}
                                md={field.name === "description" ? 12 : 4}
                                key={`${moduleIndex}-${sectionIndex}-${fieldIndex}`}
                              >
                                <Box>
                                  <Typography variant="body2" color="textSecondary">{field.label}</Typography>

                                  <Typography variant="body1" fontWeight="medium">
                                    {(() => {
                                      const value = templateJobData?.data?.dynamic_job_data?.[section.name]?.[field.name];

                                      if (field.name === "members") {
                                        const value = templateJobData?.data?.dynamic_job_data?.[section.name]?.[field.name];
                                        // console.log("value",jobData?.dynamic_job_data?.[section.name]?.[field.name]);
                                        if (Array.isArray(value)) {
                                          return value?.map(member => member?.name).filter(Boolean).join(', ') || '-';
                                        }
                                        if (value && typeof value === 'object') {
                                          return value.name || '-';
                                        }
                                      }
                                      if (field.name === "speciality") {
                                        return Array.isArray(value) ? value.map(specialites => specialites).filter(Boolean).join(', ') || '-' : '-';
                                      }
                                      if (field.name === "description") {
                                        // Handle the description object with multiple sub-fields
                                        if (value && typeof value === 'object') {
                                          return (
                                            <Box sx={{ mt: 1 }}>
                                              {/* Job Description */}
                                              {value.job_description && (
                                                <Box sx={{ mb: 3 }}>
                                                  {/* <Typography variant="subtitle2" color="primary" sx={{ mb: 1, fontWeight: 'bold' }}>
                                            Job Description:
                                          </Typography> */}
                                                  <Box
                                                    sx={{
                                                      border: '1px solid #e0e0e0',
                                                      borderRadius: '8px',
                                                      padding: '16px',
                                                      backgroundColor: '#fafafa',
                                                      minHeight: '80px',
                                                      '& p': {
                                                        margin: '8px 0',
                                                        lineHeight: '1.6',
                                                      },
                                                      '& ul, & ol': {
                                                        marginLeft: '20px',
                                                        marginTop: '8px',
                                                        marginBottom: '8px',
                                                      },
                                                      '& li': {
                                                        marginBottom: '4px',
                                                      },
                                                      '& strong, & b': {
                                                        fontWeight: '600',
                                                      },
                                                      '& em, & i': {
                                                        fontStyle: 'italic',
                                                      }
                                                    }}
                                                  >
                                                    <div
                                                      dangerouslySetInnerHTML={{ __html: value.job_description }}
                                                    />
                                                  </Box>
                                                </Box>
                                              )}

                                              {/* Requirements */}
                                              {value.requirements && (
                                                <Box sx={{ mb: 3 }}>
                                                  <Typography variant="subtitle2" color="primary" sx={{ mb: 1, fontWeight: 'bold' }}>
                                                    Requirements:
                                                  </Typography>
                                                  <Box
                                                    sx={{
                                                      border: '1px solid #e0e0e0',
                                                      borderRadius: '8px',
                                                      padding: '16px',
                                                      backgroundColor: '#fafafa',
                                                      minHeight: '80px',
                                                      '& p': {
                                                        margin: '8px 0',
                                                        lineHeight: '1.6',
                                                      },
                                                      '& ul, & ol': {
                                                        marginLeft: '20px',
                                                        marginTop: '8px',
                                                        marginBottom: '8px',
                                                      },
                                                      '& li': {
                                                        marginBottom: '4px',
                                                      },
                                                      '& strong, & b': {
                                                        fontWeight: '600',
                                                      },
                                                      '& em, & i': {
                                                        fontStyle: 'italic',
                                                      }
                                                    }}
                                                  >
                                                    <div
                                                      dangerouslySetInnerHTML={{ __html: value.requirements }}
                                                    />
                                                  </Box>
                                                </Box>
                                              )}

                                              {/* Benefits */}
                                              {value.benefits && (
                                                <Box sx={{ mb: 3 }}>
                                                  <Typography variant="subtitle2" color="primary" sx={{ mb: 1, fontWeight: 'bold' }}>
                                                    Benefits:
                                                  </Typography>
                                                  <Box
                                                    sx={{
                                                      border: '1px solid #e0e0e0',
                                                      borderRadius: '8px',
                                                      padding: '16px',
                                                      backgroundColor: '#fafafa',
                                                      minHeight: '80px',
                                                      '& p': {
                                                        margin: '8px 0',
                                                        lineHeight: '1.6',
                                                      },
                                                      '& ul, & ol': {
                                                        marginLeft: '20px',
                                                        marginTop: '8px',
                                                        marginBottom: '8px',
                                                      },
                                                      '& li': {
                                                        marginBottom: '4px',
                                                      },
                                                      '& strong, & b': {
                                                        fontWeight: '600',
                                                      },
                                                      '& em, & i': {
                                                        fontStyle: 'italic',
                                                      }
                                                    }}
                                                  >
                                                    <div
                                                      dangerouslySetInnerHTML={{ __html: value.benefits }}
                                                    />
                                                  </Box>
                                                </Box>
                                              )}

                                              {/* Show fallback if no description fields exist */}
                                              {!value.job_description && !value.requirements && !value.benefits && (
                                                <Box
                                                  sx={{
                                                    border: '1px solid #e0e0e0',
                                                    borderRadius: '8px',
                                                    padding: '16px',
                                                    backgroundColor: '#fafafa',
                                                    minHeight: '80px',
                                                    mt: 1,
                                                  }}
                                                >
                                                  <p style={{ color: '#666', fontStyle: 'italic', margin: 0 }}>No description provided</p>
                                                </Box>
                                              )}
                                            </Box>
                                          );
                                        }

                                        // Fallback for string description (backward compatibility)
                                        return (
                                          <Box
                                            sx={{
                                              border: '1px solid #e0e0e0',
                                              borderRadius: '8px',
                                              padding: '16px',
                                              backgroundColor: '#fafafa',
                                              minHeight: '120px',
                                              mt: 1,
                                              '& p': {
                                                margin: '8px 0',
                                                lineHeight: '1.6',
                                              },
                                              '& ul, & ol': {
                                                marginLeft: '20px',
                                                marginTop: '8px',
                                                marginBottom: '8px',
                                              },
                                              '& li': {
                                                marginBottom: '4px',
                                              },
                                              '& strong, & b': {
                                                fontWeight: '600',
                                              },
                                              '& em, & i': {
                                                fontStyle: 'italic',
                                              }
                                            }}
                                          >
                                            <div
                                              dangerouslySetInnerHTML={{ __html: value || '<p style="color: #666; font-style: italic;">No description provided</p>' }}
                                            />
                                          </Box>
                                        );
                                      }
                                      // Handle object fields (owner, pipeline, location, members, etc.)
                                      if (value && typeof value === 'object' && value !== null) {
                                        return value.name || '-';
                                      }
                                      // Handle non-object fields (string, number, etc.)
                                      return value || '-';
                                    })()}
                                  </Typography>
                                </Box>
                              </Grid>
                            ))}
                          </Grid>
                        </CardContent>
                      </Card>
                    </div>
                  ))
                )}
                {/* <Typography variant="h6" gutterBottom color="primary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Person /> Job Opening Information
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6} md={4}>
                    <Box>
                      <Typography variant="body2" color="textSecondary">Job Id</Typography>
                      <Typography variant="body1" fontWeight="medium">DraftJob00{textValue.id || '-'}</Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} sm={6} md={4}>
                    <Box>
                      <Typography variant="body2" color="textSecondary">Job Title</Typography>
                      <Typography variant="body1" fontWeight="medium">{textValue.title || '-'}</Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} sm={6} md={4}>
                    <Box>
                      <Typography variant="body2" color="textSecondary">Number of vacancies</Typography>
                      <Typography variant="body1" fontWeight="medium">{textValue.vacancies || '-'}</Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} sm={6} md={4}>
                    <Box>
                      <Typography variant="body2" color="textSecondary">Department</Typography>
                      <Typography variant="body1" fontWeight="medium">{textValue.department || '-'}</Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} sm={6} md={4}>
                    <Box>
                      <Typography variant="body2" color="textSecondary">Job Owner</Typography>
                      <Typography variant="body1" fontWeight="medium">{textValue.owner || '-'}</Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} sm={6} md={4}>
                    <Box>
                      <Typography variant="body2" color="textSecondary">Team member involved</Typography>
                      <Typography variant="body1" fontWeight="medium">{textValue.member_names || '-'}</Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} sm={6} md={4}>
                    <Box>
                      <Typography variant="body2" color="textSecondary">Type</Typography>
                      <Typography variant="body1" fontWeight="medium">{textValue.type || '-'}</Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} sm={6} md={4}>
                    <Box>
                      <Typography variant="body2" color="textSecondary">Job Nature</Typography>
                      <Typography variant="body1" fontWeight="medium">{textValue.nature || '-'}</Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} sm={6} md={4}>
                    <Box>
                      <Typography variant="body2" color="textSecondary">Work Experience From</Typography>
                      <Typography variant="body1" fontWeight="medium">{textValue.exp_min || '-'}</Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} sm={6} md={4}>
                    <Box>
                      <Typography variant="body2" color="textSecondary">Work Experience To</Typography>
                      <Typography variant="body1" fontWeight="medium">{textValue.exp_max || '-'}</Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} sm={6} md={4}>
                    <Box>
                      <Typography variant="body2" color="textSecondary">Minimum Education</Typography>
                      <Typography variant="body1" fontWeight="medium">{textValue.education || '-'}</Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} sm={6} md={4}>
                    <Box>
                      <Typography variant="body2" color="textSecondary">Salary unit</Typography>
                      <Typography variant="body1" fontWeight="medium">{textValue.salary_type || '-'}</Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} sm={6} md={4}>
                    <Box>
                      <Typography variant="body2" color="textSecondary">Salary From</Typography>
                      <Typography variant="body1" fontWeight="medium">{textValue.salary_min || '-'}</Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} sm={6} md={4}>
                    <Box>
                      <Typography variant="body2" color="textSecondary">Salary To</Typography>
                      <Typography variant="body1" fontWeight="medium">{textValue.salary_max || '-'}</Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} sm={6} md={4}>
                    <Box>
                      <Typography variant="body2" color="textSecondary">Currency</Typography>
                      <Typography variant="body1" fontWeight="medium">{textValue.currency || '-'}</Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} sm={6} md={4}>
                    <Box>
                      <Typography variant="body2" color="textSecondary">Speciality</Typography>
                      <Typography variant="body1" fontWeight="medium">{textValue.speciality || '-'}</Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12}>
                    <Box>
                      <Typography variant="body2" color="textSecondary">Description</Typography>
                      <Typography variant="body1" fontWeight="medium">
                        <Box
                          sx={{
                            border: '1px solid #e0e0e0',
                            borderRadius: '8px',
                            padding: '16px',
                            backgroundColor: '#fafafa',
                            minHeight: '120px',
                            mt: 1,
                            '& p': {
                              margin: '8px 0',
                              lineHeight: '1.6',
                            },
                            '& ul, & ol': {
                              marginLeft: '20px',
                              marginTop: '8px',
                              marginBottom: '8px',
                            },
                            '& li': {
                              marginBottom: '4px',
                            },
                            '& strong, & b': {
                              fontWeight: '600',
                            },
                            '& em, & i': {
                              fontStyle: 'italic',
                            }
                          }}
                        >
                          <div
                            dangerouslySetInnerHTML={{ __html: textValue.description || '<p style="color: #666; font-style: italic;">No description provided</p>' }}
                          />
                        </Box>
                      </Typography>
                    </Box>
                  </Grid>
                </Grid> */}
              </div>
            </CardContent>
          </Card>
        </div>
      </Container>
    </Box>
  );
};

export default PerticularTemplateJob;