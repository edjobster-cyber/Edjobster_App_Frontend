import { ArrowBack, Person, Edit } from "@mui/icons-material";
import { AppBar, Box, Card, CardContent, CircularProgress, Container, Divider, Grid, IconButton, Paper, Toolbar, Typography, Tooltip, useMediaQuery, useTheme, Button, Chip, Stack, FormControlLabel, Radio, Checkbox } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useGetModulesTypesDetailsQuery } from "../../../redux/services/settings/ModuleService";
import CustomTooltip from "../../../components/CustomTooltip";

const AssesmentPreview = () => {

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const navigate = useNavigate();

  const { data: moduleData, refetch: moduleRefetch, isLoading: moduleLoading } = useGetModulesTypesDetailsQuery("assessment");
  const { state = {} } = useLocation();
  const { name, form, assessmentId, type, categoryName, description, dynamic_assessment_data: dynamicAssessmentData } = state;

  const isMultiType = (qType) => qType === 'MULTIPLE_CHOICE_MULTI';
  const isSingleType = (qType) => qType === 'MULTIPLE_CHOICE_SINGLE';
  const isOpenEnded = (qType) => qType === 'OPEN_ENDED';
  const handleEditClick = () => {
    // Add your edit logic here
    navigate(`/dashboard/assessments/edit-assessment/${assessmentId}`);
  };

  useEffect(() => {
    moduleRefetch();
  }, [])

  const handleScrollToSection = (sectionId) => {
    const section = document.getElementById(sectionId);
    if (section) {
      const headerHeight = 230; // Adjust this value based on your header height (AppBar + Tabs)
      const elementPosition = section.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerHeight;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  if (moduleLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '90vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '90vh', bgcolor: 'grey.50' }}>
      {/* Header */}
      <AppBar
        position="sticky"
        sx={{ top: '65px' }}
        style={{ backgroundColor: "white", boxShadow: "none" }}
      >

        <Paper elevation={1} sx={{ marginBottom: "15px" }}>
          <Toolbar>
            <IconButton edge="start" onClick={() => window.history.back()}>
              <ArrowBack />
            </IconButton>
            <Box sx={{ flex: 1, ml: 2 }}>
              <Typography variant="h5" fontWeight="bold">{name || 'Assessment Preview'}</Typography>
              <Typography variant="body2" color="textSecondary">
                {description || 'Preview Assessment'} {categoryName ? `• ${categoryName}` : ''}
              </Typography>
            </Box>

            {/* Action Buttons added here */}
            {!isMobile && (
              <CustomTooltip text="Edit Assessment"  >
                <Button
                  color="info"
                  sx={{
                    bgcolor: '#3366ff',
                    color: 'white',
                    '&:hover': { bgcolor: '#2952cc' }
                  }}
                  onClick={handleEditClick}
                >
                  <Edit/> Edit Assessment
                </Button>
              </CustomTooltip>
            )}

            {/* <IconButton onClick={handleMenuOpen}>
              <MoreVert />
            </IconButton>  */}
          </Toolbar>
        </Paper>


        {/* Mobile Contact Info */}
        {isMobile && (
          <Paper sx={{ p: 2, m: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Typography variant="body2">{ }</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2">{ }</Typography>
            </Box>

            {/* Action buttons for mobile */}
            {/* <ActionButtons candidateData={} isMobile={isMobile} /> */}
            {/* <ActionButtons isMobile={isMobile} /> */}

          </Paper>
        )}

        {/* Navigation Tabs */}
        {/* <Paper elevation={1} >
          <Tabs
            value={false} // disable active tab logic
            variant={isMobile ? "scrollable" : "standard"}
            scrollButtons="auto"
            sx={{ borderBottom: 1, borderColor: 'divider' }}
          >
            <Tab label="Overview" onClick={() => handleScrollToSection('overview-section')} />
          </Tabs>
        </Paper> */}
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 3 }}>
        {/* Tab Panels */}
        <div id="overview-section">
          <Card elevation={2} sx={{ mb: 3 }}>
            <CardContent>
              {moduleData?.data?.map((module, moduleIndex) =>
                module.form?.map((section, sectionIndex) => (
                  <div key={`${moduleIndex}-${sectionIndex}`}>
                    <Typography variant="h6" gutterBottom color="primary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Person /> {section.label}
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    <Grid container spacing={3}>
                      {section.fields?.map((field, fieldIndex) => {
                        if (field.name !== "questions_types") {
                          return (
                            <Grid
                              item
                              xs={12}
                              sm={field.name === "email_msg" ? 12 : 6}
                              md={field.name === "email_msg" ? 12 : 4}
                              key={`${moduleIndex}-${sectionIndex}-${fieldIndex}`}
                            >
                              <Box>
                                <Typography variant="body2" color="textSecondary">
                                  {field.label}

                                </Typography>

                                <Typography variant="body1" fontWeight="medium">
                                  {(() => {
                                    const fieldValue = dynamicAssessmentData?.[section.name]?.[field.name];

                                    if (["assessment_category"].includes(field.name)) {
                                      return fieldValue?.name || '-';
                                    }

                                    return fieldValue || '-';
                                  })()}
                                </Typography>
                              </Box>
                            </Grid>
                          )
                        }
                        return null;
                      })}
                    </Grid>
                  </div>
                )))}

              <Box sx={{ marginTop: '20px', borderTop: '1px solid #E0E0E0' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mt: 2 }}>
                  <Typography variant="h5" sx={{ fontWeight: '700' }}>{name || 'Assessment'} <span style={{ fontWeight: 250 }}>{`[${form?.length || 0}]`}</span></Typography>
                  {!!(form?.length) && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>Legend:</Typography>
                      <Chip size="small" variant="outlined" label="Single Choice" />
                      <Chip size="small" variant="outlined" label="Multiple Choice" />
                      <Chip size="small" variant="outlined" label="Open Ended" />
                    </Box>
                  )}
                </Box>

                <Box sx={{ marginTop: '10px' }}>
                  {form?.map((question, index) => (
                    <Paper key={index} variant="outlined" sx={{ p: 1.5, borderRadius: 2, mb: 1.25 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5, gap: 1, flexWrap: 'wrap' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                          <Typography variant="body1" sx={{ fontWeight: 700, whiteSpace: 'pre-wrap' }}>{`${index + 1}. ${question?.question || '-'}`}</Typography>
                          {!!question?.type && (
                            <Chip size="small" variant="outlined" label={(question?.type || '').replaceAll('_', ' ')} />
                          )}
                          {question?.optional && <Chip size="small" color="warning" variant="outlined" label="Optional" />}
                        </Box>
                      </Box>

                      {Array.isArray(question?.options) && question.options.length > 0 && (
                        <Stack spacing={0.75} sx={{ mt: 0.5 }}>
                          {question.options.map((opt, optIdx) => (
                            <Box key={optIdx} sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                              px: 1,
                              py: 0.5,
                              borderRadius: 1,
                              border: '1px solid',
                              borderColor: 'divider',
                              bgcolor: 'background.paper'
                            }}>
                              <FormControlLabel
                                control={isMultiType(question?.type) ? <Checkbox size="small" disabled /> : <Radio size="small" disabled />}
                                checked={false}
                                label={
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Typography variant="body2">{opt?.text ?? opt?.label ?? String(opt)}</Typography>
                                    {typeof opt?.points !== 'undefined' && (
                                      <Chip size="small" variant="outlined" label={`${opt?.points ?? 0} pts`} />
                                    )}
                                  </Box>
                                }
                              />
                            </Box>
                          ))}
                        </Stack>
                      )}

                      {isOpenEnded(question?.type) && (
                        <Box sx={{ backgroundColor: '#fafafa', border: '1px solid #eee', borderRadius: '6px', p: 1.25, mt: 0.5 }}>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>Open response</Typography>
                          <Typography variant="body2">—</Typography>
                        </Box>
                      )}
                    </Paper>
                  ))}
                </Box>
              </Box>
            </CardContent>
          </Card >
        </div>
      </Container>
    </Box>
  );
}
export default AssesmentPreview;