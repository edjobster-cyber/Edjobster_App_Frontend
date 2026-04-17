import { useSelector } from 'react-redux';
import './publish.css';
import { Container, Grid, InputLabel, TextField, Box, Typography } from '@mui/material';

const Publish = (moduleData) => {
  const job = useSelector((state) => state.job.job);
  return (
    <>
      <Container>
        <Grid container sx={{ mt: 4 }} spacing={2}>
          {moduleData?.moduleData?.data?.map((module, mIdx) =>
            module.form?.map((section, sIdx) =>
              section.fields?.map((field, fIdx) => {
                const key = `mod${mIdx}-sec${sIdx}-fld${fIdx}-${field.name}`;
                const fieldValue = job?.dynamic_job_data?.[section.name]?.[field.name.toLowerCase().replace(/\s+/g, '_')];
                let displayValue = '';

                if (field.name === 'members') {
                  const value = job?.dynamic_job_data?.[section.name]?.[field.name];
                  displayValue = Array.isArray(value)
                    ? value.map(member => member?.name).filter(Boolean).join(', ')
                    : '-';
                } 
                else if (field.name === 'speciality') {
                  const value = job?.dynamic_job_data?.[section.name]?.[field.name];
                  displayValue = Array.isArray(value)
                    ? value.map(speciality => speciality).filter(Boolean).join(', ')
                    : '-';
                } else if (field.name === 'description') {
                  // Use the same description logic as PerticularJob.js
                  const value = job?.dynamic_job_data?.[section.name]?.[field.name];
                  if (value && typeof value === 'object') {
                    displayValue = (
                      <Box sx={{ mt: 1 }}>
                        {/* Job Description */}
                        {value.job_description && (
                          <Box sx={{ mb: 3 }}>
                            <Typography variant="subtitle2" color="primary" sx={{ mb: 1, fontWeight: 'bold' }}>
                              Job Description:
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
                  } else {
                    // Fallback for string description (backward compatibility)
                    displayValue = (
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
                } else {
                  displayValue =
                    typeof fieldValue === 'object' && fieldValue !== null
                      ? fieldValue.name || fieldValue.id || ''
                      : fieldValue || '';
                }

                return (
                  <Grid item md={field.name === "description" ? 12 : 5} sx={{ mb: 2 }} key={key}>
                    {field.name === "description" ? (
                      <>
                        <InputLabel sx={{ mb: 1, fontWeight: 'bold' }}>{"Description Information"}</InputLabel>
                        {displayValue}
                      </>
                    ) : (
                      <TextField
                        label={field.label || "Field"}
                        value={displayValue}
                        inputProps={{
                          readOnly: true,
                        }}
                        variant="outlined"
                        size="small"
                        fullWidth
                      />
                    )}
                  </Grid>
                );
              })
            )
          )}
        </Grid>
      </Container>
    </>
  );
};
export default Publish;