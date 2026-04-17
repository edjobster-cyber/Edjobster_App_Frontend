import React from 'react'
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Radio, FormControlLabel, Checkbox, Stack, useMediaQuery, Chip, Typography, Divider, Box, Paper, Tooltip } from '@mui/material';
import { Container } from '@mui/system';
import { useTheme } from '@mui/material/styles';
import MatchScoreGauge from '../../../components/MatchScoreGauge';

// No status coloring required

const isMultiType = (type) => type === 'MULTIPLE_CHOICE_MULTI';
const isSingleType = (type) => type === 'MULTIPLE_CHOICE_SINGLE';
const isOpenEnded = (type) => type === 'OPEN_ENDED';

// Color palette from image: high to low points
const POINT_COLORS = ['#aFF8b0', '#bffabf', '#cffbcf', '#dffde0'];

// Given options, returns: option points => color map
const getPointsColorMap = (options) => {
    if (!Array.isArray(options) || options.length === 0) return {};
    // Collect unique point values, sort descending
    const uniquePoints = [...new Set(options.map((o) => o?.points ?? 0))].sort((a, b) => b - a);
    // Only as many colors as unique values
    const colorMap = {};
    uniquePoints.forEach((pt, idx) => {
        colorMap[pt] = POINT_COLORS[idx] || POINT_COLORS[POINT_COLORS.length - 1];
    });
    return colorMap;
};

const AssesmentModal = (props) => {
    const { open, handleClose, data } = props;
    const theme = useTheme();
    const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));
    
    // Normalize input:
    // - Supports shapes like: [{ assessment_name, questions: [ ... ] }, ...]
    // - Also supports already-flat arrays of question objects: [ { question, ... }, ... ]
    // - Keeps compatibility with any summary-like objects alongside
    const normalized = Array.isArray(data) ? data.flat() : [];
    // Find summary either at the top level or inside nested question arrays
    const summaryCandidates = [
        ...normalized,
        ...normalized.flatMap((e) => (Array.isArray(e?.questions) ? e.questions : [])),
    ];
    const summary = summaryCandidates.find(
        (e) => e && (e.status === 'SUMMARY' || typeof e.weighted_percentage !== 'undefined')
    );
    const questions = normalized.flatMap((entry) => {
        if (Array.isArray(entry?.questions)) {
            return entry.questions.filter((q) => q && q.question);
        }
        return entry && entry.question ? [entry] : [];
    });

    const isOptionSelected = (q, optionText) => {
        if (isMultiType(q?.type)) {
            return Array.isArray(q?.candidate_answer) && q.candidate_answer.includes(optionText);
        }
        if (isSingleType(q?.type)) {
            return q?.candidate_answer === optionText;
        }
        return false;
    };

    return (
        <Dialog open={open} onClose={handleClose} fullWidth maxWidth="lg" style={{ marginTop: '60px' }}>
            <DialogTitle>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        {/* <img src={process.env.PUBLIC_URL + '/images/edjobster-06.png'} alt="Assessment" style={{ width: 40, height: 40, borderRadius: 8 }} /> */}
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>Assessment Response</Typography>
                    </Box>
                    {summary && (
                        <Box sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            px: 1.5,
                            py: 1,
                            bgcolor: '#fff',
                            border: '1px solid #e5e7eb',
                            borderRadius: 5,
                            minWidth: 60
                        }}>
                            <MatchScoreGauge
                                value={typeof summary?.weighted_percentage === 'number' ? summary.weighted_percentage : parseFloat(summary?.weighted_percentage || 0)}
                                size={isSmallScreen ? 50 : 50}
                                strokeWidth={isSmallScreen ? 6 : 6}
                                label={isSmallScreen ? 'MATCH' : 'MATCH'}
                            />
                        </Box>
                    )}
                </Box>
            </DialogTitle>
            <DialogContent
                sx={{
                    maxHeight: '65vh',
                    overflowY: 'auto',
                    padding: isSmallScreen ? '0.5rem' : '1rem',
                    paddingTop: isSmallScreen ? '1rem' : '2rem',
                    paddingBottom: isSmallScreen ? '3rem' : '6rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: isSmallScreen ? '1rem' : '2rem',
                }}
            >
                <Stack sx={{ marginLeft: 'auto', marginRight: 'auto', width: '100%' }}>
                    {questions?.length > 0 ? (
                        <>
                            {questions.map((q, index) => (
                                <Paper key={q?.id || index} variant="outlined" sx={{ width: '100%', p: 1.5, borderRadius: 2, mb: '1rem' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5, gap: 1, flexWrap: 'wrap' }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                                                {index + 1}) {q?.question}
                                            </Typography>
                                            {(q?.type || q?.question_type) && (
                                                <Chip size="small" variant="outlined" label={(q?.type || q?.question_type || '').replaceAll('_', ' ')} />
                                            )}
                                        </Box>
                                    </Box>
                                    <Typography variant="body2" sx={{ color: 'text.secondary', mb: 0.75, display: 'flex', alignItems: 'center', gap: 2 }}>
                                        Points: <strong>{q?.points_earned ?? 0}</strong> / {q?.max_points ?? 0}
                                        <span style={{ color: '#666', fontWeight: 400 }}>|</span>
                                        Weightage:
                                        <strong>{typeof q?.achieved_weightage !== 'undefined' ? Math.round(q.achieved_weightage * 10) / 10 : '-'}</strong>
                                        /
                                        <strong>{typeof q?.weightage !== 'undefined' ? Math.round(q.weightage * 10) / 10 : '-'}</strong>
                                    </Typography>

                                    {Array.isArray(q?.options) && q.options.length > 0 && (
                                        <Stack spacing={0.75} sx={{ mb: 0.5 }}>
                                            {q.options.map((opt, optIdx) => {
                                                const selected = isOptionSelected(q, opt?.text);
                                                // Special case: exactly 2 options and SINGLE type
                                                let bgColor;
                                                if (isSingleType(q.type) && q.options.length === 2) {
                                                    bgColor = optIdx === 0 ? '#aFF8b0' : '#dffde0';
                                                } else {
                                                    const colorMap = getPointsColorMap(q.options);
                                                    bgColor = colorMap[opt?.points ?? 0] || POINT_COLORS[POINT_COLORS.length - 1];
                                                }
                                                return (
                                                    <Tooltip key={`${q.id || index}_${optIdx}`} title={`${opt?.points ?? 0} point${(opt?.points ?? 0) === 1 ? '' : 's'}`} >
                                                        <Box sx={{
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: 1,
                                                            px: 1,
                                                            py: 0.5,
                                                            borderRadius: 1,
                                                            border: '1px solid',
                                                            borderColor: selected ? 'success.light' : 'divider',
                                                            bgcolor: bgColor,
                                                            boxShadow: selected ? '0 0 0 2px #a2e9ac inset' : undefined
                                                        }}>
                                                            <FormControlLabel
                                                                control={isMultiType(q.type) ? <Checkbox size="small" disabled /> : <Radio size="small" disabled />}
                                                                checked={selected}
                                                                label={
                                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                        <Typography variant="body2">{opt?.text}</Typography>
                                                                        <Chip size="small" variant="outlined" label={`${opt?.points ?? 0} pts`} />
                                                                    </Box>
                                                                }
                                                            />
                                                        </Box>
                                                    </Tooltip>
                                                );
                                            })}
                                        </Stack>
                                    )}

                                    {isOpenEnded(q?.type) && (
                                        <Box sx={{ backgroundColor: '#fafafa', border: '1px solid #eee', borderRadius: '6px', p: 1.25 }}>
                                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                                Candidate answer
                                            </Typography>
                                            <Typography variant="body2">{q?.candidate_answer || '—'}</Typography>
                                        </Box>
                                    )}
                                </Paper>
                            ))}

                            {/* Summary section removed as per request */}
                        </>
                    ) : (
                        <Container sx={{ textAlign: 'center', color: 'red', marginTop: '10px' }}>
                            Assessment data not available
                        </Container>
                    )}
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} variant="outlined">Close</Button>
            </DialogActions>
        </Dialog>
    )
}

export default AssesmentModal
