import React, { useState } from 'react';
import {
    Box,
    Paper,
    Button,
    Typography,
    TextField,
    Select as MUISelect,
    MenuItem,
    FormControl,
    Stack,
    Chip,
    Checkbox,
    RadioGroup,
    Radio,
    FormControlLabel,
    InputAdornment,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
} from '@mui/material';
import { Add, Close, DragIndicator, InfoOutlined } from '@mui/icons-material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import Iconify from '../../../components/Iconify';
import CustomTooltip from '../../../components/CustomTooltip';

const getTypeLabel = (type) => {
    switch (type) {
        case 'BINARY':
            return 'Single Choice';
        case 'MULTIPLE_CHOICE_SINGLE':
            return 'Single Choice';
        case 'MULTIPLE_CHOICE_MULTI':
            return 'Multi Choice';
        case 'OPEN_ENDED':
            return 'Open Ended';
        default:
            return '';
    }
};

const getOptionRangeText = (type) => {
    const ranges = {
        MULTIPLE_CHOICE_SINGLE: '(2-4 options)',
        MULTIPLE_CHOICE_MULTI: '(2-6 options)',
    };
    return ranges[type] || '';
};

export const QuestionCard = ({ q, displayIndex, onChangeQuestion, onChangeOption, onAddOption, onRemoveOption, onChangeOptionPoints, onChangeWeightage, onDeleteQuestion, selected, onToggleSelect, onToggleMustHave, onToggleRequired, scrollRef }) => {
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

    const handleDeleteClick = () => {
        setDeleteDialogOpen(true);
    };

    const handleConfirmDelete = () => {
        setDeleteDialogOpen(false);
        if (onDeleteQuestion) {
            onDeleteQuestion(q.id);
        }
    };

    const handleCancelDelete = () => {
        setDeleteDialogOpen(false);
    };

    const renderEditor = () => {
        if (q.type === 'OPEN_ENDED') {
            return <></>;
        }

        return (
            <Stack spacing={2} sx={{ mt: 1, width: '100%' }}>
                {(q.options || []).map((opt, idx) => (
                    <Box key={idx} sx={{ mb: '8px !important', mt: '0px !important' }}>
                        <Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                                <Typography sx={{ fontSize: 12, color: 'black', backgroundColor: 'transparent !important' }}>{`Option ${idx + 1}`}</Typography>
                                <Typography sx={{ fontSize: 12, color: 'black', minWidth: 90, textAlign: 'right', backgroundColor: 'transparent !important', display: { xs: 'none', sm: 'block' } }}>Option Weightage (0 - 10)</Typography>
                            </Box>
                            <Box key={idx} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 140px' }, gap: '10px', alignItems: 'center', mb: 1 }}>
                                <Box display="flex" gap={{ sm: '10px' }}>
                                    <TextField
                                        size="small"
                                        value={opt?.text ?? ''}
                                        onChange={(e) => onChangeOption && onChangeOption(q.id, idx, e.target.value)}
                                        fullWidth
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: '#FFFFFF',
                                            },
                                            width: { xs: '100%', md: '89%', lg: '88.1%', xl: '91.9%' },
                                        }}
                                    />
                                    {Array.isArray(q.options) && q.options.length > 2 && (
                                        <Button
                                            variant="outlined"
                                            size="small"
                                            onClick={() => onRemoveOption && onRemoveOption(q.id, idx)}
                                            sx={{
                                                backgroundColor: '#F7F8FD',
                                                minWidth: '40px',
                                                minHeight: '40px',
                                                borderRadius: '8px',
                                                borderColor: 'primary.light',
                                                color: 'primary.main',
                                                display: { xs: 'none', sm: 'inline-flex' },
                                                p: 0,
                                                '& .MuiSvgIcon-root': { fontSize: 20 },
                                                '&:hover': {
                                                    backgroundColor: '#EEF3FF',
                                                    borderColor: 'primary.main',
                                                },
                                            }}
                                        >
                                            <Close />
                                        </Button>
                                    )}
                                </Box>
                                <Box display={{ xs: 'flex', sm: 'block' }} justifyContent="space-between" alignItems="flex-end">
                                    <Box display={{ xs: 'flex', sm: 'block' }} flexWrap="wrap">
                                        <Typography sx={{ fontSize: 12, color: 'black', minWidth: 90, backgroundColor: 'transparent !important', display: { xs: 'block', sm: 'none' } }}>Points (0% - 10%)</Typography>
                                        <FormControl size="small" fullWidth sx={{ '& .MuiOutlinedInput-root': { backgroundColor: '#FFFFFF' } }}>
                                            <MUISelect value={opt?.points ?? 0} onChange={(e) => onChangeOptionPoints && onChangeOptionPoints(q.id, idx, e.target.value)} displayEmpty>
                                                {[...Array(11)].map((_, i) => (
                                                    <MenuItem key={i} value={i}>
                                                        {i}
                                                    </MenuItem>
                                                ))}
                                            </MUISelect>
                                        </FormControl>
                                    </Box>

                                    {Array.isArray(q.options) && q.options.length > 2 && (
                                        <Button
                                            variant="outlined"
                                            size="small"
                                            onClick={() => onRemoveOption && onRemoveOption(q.id, idx)}
                                            sx={{
                                                backgroundColor: '#F7F8FD',
                                                minWidth: '40px',
                                                minHeight: '39px',
                                                borderRadius: '8px',
                                                borderColor: 'primary.light',
                                                color: 'primary.main',
                                                display: { xs: 'inline-flex', sm: 'none' },
                                                p: 0,
                                                '& .MuiSvgIcon-root': { fontSize: 20 },
                                                '&:hover': {
                                                    backgroundColor: '#EEF3FF',
                                                    borderColor: 'primary.main',
                                                },
                                            }}
                                        >
                                            <Close />
                                        </Button>
                                    )}
                                </Box>
                            </Box>
                            <Box />
                        </Box>
                    </Box>
                ))}

                <Box sx={{ mt: '0px !important' }}>
                    <Button
                        variant="outlined"
                        size="small"
                        startIcon={<Add />}
                        sx={{ backgroundColor: '#F7F8FD' }}
                        onClick={() => onAddOption && onAddOption(q.id)}
                        disabled={
                            (q.type === 'MULTIPLE_CHOICE_SINGLE' && q.options?.length >= 4) ||
                            (q.type === 'MULTIPLE_CHOICE_MULTI' && q.options?.length >= 6)
                        }
                    >
                        Add Option
                    </Button>
                    <Typography sx={{ fontSize: 11, color: 'text.secondary', ml: 1, display: 'inline' }}>
                        {getOptionRangeText(q.type)}
                    </Typography>
                </Box>
            </Stack>
        );
    };

    return (
        <Paper ref={scrollRef} variant="outlined" sx={{ p: 1.5, mb: 1.5, background: '#F2F2F2' }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 144px' }, gap: 2, alignItems: 'start', pb: 0.5 }}>
                <Box sx={{ gap: '10px', width: { xs: '100%', sm: '100%', display: 'flex', flexDirection: 'column', justifyContent: "space-between", height: "100%" } }}>
                    <Stack direction="row" justifyContent="space-between" sx={{ gap: '12px', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'flex-start', md: 'center' } }}>
                        <Box display="flex" gap={{ md: '7px' }} flexDirection={{ xs: 'column', sm: 'row' }} width={{ xs: '100%', sm: 'auto' }}>
                            <Box display="flex" alignItems="center" justifyContent={{ xs: 'space-between', sm: 'none' }}>
                                <Box display="flex" width="65px">
                                    <Checkbox size="small" checked={!!selected} onChange={onToggleSelect} sx={{ p: 0 }} />
                                    <Typography variant="subtitle1" sx={{ backgroundColor: 'transparent !important', color: 'black', pl: 1 }}>
                                        Q. {displayIndex}
                                    </Typography>
                                </Box>
                                {q.__source === 'custom' && (
                                    <CustomTooltip text="Delete Question" >
                                        <Button
                                            color="error"
                                            size="small"
                                            onClick={handleDeleteClick}
                                            sx={{
                                                minWidth: '40px',
                                                '&:hover': { backgroundColor: 'transparent', '& .delete-icon': { color: 'error.main' } },
                                                p: '0px',
                                                display: { xs: 'block', sm: 'none' },
                                            }}
                                        >
                                            <Iconify icon="eva:trash-2-outline" width={24} height={24} className="delete-icon" sx={{ color: '#808080', p: '0px' }} />
                                        </Button>
                                    </CustomTooltip>
                                )}
                            </Box>

                            <Stack direction="row" spacing={1} alignItems="center">
                                <Chip size="small" label={getTypeLabel(q.type)} sx={{ bgcolor: '#EEEEEE', color: '#555580' }} />
                                <Chip
                                    size="small"
                                    icon={q.__source === 'custom' ? undefined : <AutoAwesomeIcon sx={{ color: '#FFA143' }} />}
                                    label={q.__source === 'custom' ? 'Custom Question' : 'AI Generated'}
                                    sx={{ bgcolor: q.__source === 'custom' ? '#E7F1FF' : '#FFFBD0', color: '#555580' }}
                                />
                            </Stack>
                        </Box>
                        <Stack direction="row" alignItems="center" sx={{ flexWrap: { xs: 'wrap', sm: 'nowrap' }, rowGap: 0.5, columnGap: 2 }}>
                            <FormControlLabel
                                control={<Checkbox size="small" checked={q.scoring_config?.type === 'must_have' || false} onChange={() => onToggleMustHave && onToggleMustHave(q.id)} sx={{ p: { sx: 0, xl: 1 } }} />}
                                label={
                                    <Box display="flex" alignItems="center" gap={0.5}>
                                        <Typography sx={{ backgroundColor: 'transparent !important', color: 'black', width: '80px' }}>Must Have</Typography>
                                        <CustomTooltip text="If enabled, candidates failing this question are auto-rejected." arrow slotProps={{ tooltip: { sx: { fontSize: 12 } } }}  >
                                            <Box component="span" sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary', cursor: 'help' }}>
                                                <InfoOutlined fontSize="small" />
                                            </Box>
                                        </CustomTooltip>
                                    </Box>
                                }
                                sx={{ fontSize: '10px', backgroundColor: 'transparent !important', '& .MuiFormControlLabel-label': { backgroundColor: 'transparent', color: 'black' }, ml: { xs: '0px' }, m: { xs: '0px' } }}
                            />
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        size="small"
                                        checked={q.scoring_config?.type === 'must_have' ? true : q.required || false}
                                        onChange={() => {
                                            if (q.scoring_config?.type !== 'must_have' && onToggleRequired) {
                                                onToggleRequired(q.id);
                                            }
                                        }}
                                        disabled={q.scoring_config?.type === 'must_have'}
                                        sx={{ p: 0 }}
                                    />
                                }
                                label="Required"
                                sx={{ fontSize: '10px', backgroundColor: 'transparent !important', '& .MuiFormControlLabel-label': { backgroundColor: 'transparent', color: 'black' }, ml: 0, m: 0 }}
                            />
                        </Stack>
                    </Stack>
                    <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 1 }}>
                        <DragIndicator sx={{ color: '#9e9e9e', cursor: 'grab', display: { xs: "none", md: "block" } }} fontSize="small" />
                        <TextField
                            size="small"
                            sx={{
                                // padding: '6px 0px',
                                // paddingTop: '19.5px',
                                '& .MuiOutlinedInput-root': { backgroundColor: '#FFFFFF' },
                                '& .MuiOutlinedInput-input': { fontSize: 14 },
                                display: { xs: 'none', md: 'block' },
                            }}
                            value={q.question}
                            onChange={(e) => onChangeQuestion && onChangeQuestion(q.id, e.target.value)}
                            fullWidth
                            placeholder="Enter your question"
                        />
                    </Box>
                </Box>

                <Box sx={{ gap: 2, alignItems: 'start' }}>
                    <Box sx={{ gap: '10px' }}>
                        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" flexWrap="wrap" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={{ xs: 1, sm: 0 }}>
                            <Box display="flex" alignItems="center">
                                <Typography sx={{ fontWeight: 700, fontSize: 12, lineHeight: '24px', letterSpacing: '0%', width: 120, height: 23, opacity: 1, backgroundColor: 'transparent !important', color: 'black', mt: '5px' }}>
                                    Question Weightage
                                </Typography>
                                {q.__source === 'custom' && (
                                    <CustomTooltip text="Delete Question" >
                                        <Button
                                            color="error"
                                            size="small"
                                            onClick={handleDeleteClick}
                                            sx={{
                                                minWidth: '40px',
                                                '&:hover': { backgroundColor: 'transparent', '& .delete-icon': { color: 'error.main' } },
                                                p: '0px',
                                                display: { xs: 'none', md: 'block' },
                                            }}
                                        >
                                            <Iconify icon="eva:trash-2-outline" width={24} height={24} className="delete-icon" sx={{ color: '#808080', p: '0px' }} />
                                        </Button>
                                    </CustomTooltip>
                                )}
                            </Box>
                            <Typography sx={{ fontSize: 12, backgroundColor: 'transparent !important', color: 'black' }}>Match Score Weightage</Typography>
                            <TextField
                                name="match_score_weightage"
                                // type="number"
                                type="text"
                                inputMode="numeric"
                                value={q.scoring_config?.type === 'must_have' ? '' : q.scoring_config?.weightage ?? ''}
                                size="small"
                                disabled={q.scoring_config?.type === 'must_have'}
                                placeholder={q.scoring_config?.type === 'must_have' ? 'N/A' : 'Weightage'}
                                sx={{ minWidth: { xs: 'auto', md: 140 }, width: { xs: '100%', md: 140 }, '& .MuiOutlinedInput-root': { height: '40px', backgroundColor: q.scoring_config?.type === 'must_have' ? '#F9F9F9' : '#FFFFFF' }, paddingTop: '7px' }}
                                onChange={(e) => onChangeWeightage && onChangeWeightage(q.id, e.target.value)}
                                InputProps={{ endAdornment: <InputAdornment position="end">%</InputAdornment> }}
                            />
                        </Stack>
                        <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', gap: 1 }}>
                            <DragIndicator sx={{ color: '#9e9e9e', cursor: 'grab', display: { xs: "block", md: "none" } }} fontSize="small" />

                            <TextField
                                size="small"
                                sx={{ padding: '6px 0px', '& .MuiOutlinedInput-root': { backgroundColor: '#FFFFFF' }, '& .MuiOutlinedInput-input': { fontSize: 14 }, display: { xs: 'block', md: 'none' } }}
                                value={q.question}
                                onChange={(e) => onChangeQuestion && onChangeQuestion(q.id, e.target.value)}
                                fullWidth
                                placeholder="Enter your question"
                            />
                        </Box>
                    </Box>
                </Box>
            </Box>
            {q.type !== 'OPEN_ENDED' && selected && <hr />}
            <Box sx={{ display: selected ? 'grid' : 'none', gap: 2, alignItems: 'start' }}>
                <Box sx={{ gap: '10px', padding: '4px 0px' }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                        {renderEditor()}
                    </Stack>
                </Box>
            </Box>
            <Dialog
                open={deleteDialogOpen}
                onClose={handleCancelDelete}
                aria-labelledby="delete-dialog-title"
                aria-describedby="delete-dialog-description"
            >
                <DialogTitle id="delete-dialog-title">
                    Confirm Delete
                </DialogTitle>
                <DialogContent>
                    <DialogContentText id="delete-dialog-description">
                        Are you sure you want to delete this question? This action cannot be undone.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCancelDelete} color="primary">
                        Cancel
                    </Button>
                    <Button onClick={handleConfirmDelete} color="error" variant="contained" autoFocus>
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </Paper>
    );
};

export const PreviewQuestion = ({ q, value, onChange }) => {
    if (q.type === 'BINARY') {
        return q.question ? (
            <Paper variant="outlined" sx={{ p: { xs: 1.25, md: 1.5 }, mb: 1.25 }}>
                <Typography sx={{ mb: 1, wordBreak: 'break-word', overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}>{q.question}</Typography>
                <FormControl component="fieldset" fullWidth>
                    <RadioGroup row value={value ?? ''} onChange={(e) => onChange && onChange(q.id, e.target.value)}>
                        <FormControlLabel value="yes" control={<Radio />} label="Yes" />
                        <FormControlLabel value="no" control={<Radio />} label="No" />
                    </RadioGroup>
                </FormControl>
            </Paper>
        ) : (
            ''
        );
    }

    if (q.type === 'MULTIPLE_CHOICE_SINGLE') {
        return q.question ? (
            <Paper variant="outlined" sx={{ p: { xs: 1.25, md: 1.5 }, mb: 1.25 }}>
                <Typography sx={{ mb: 1, wordBreak: 'break-word', overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}>{q.question}</Typography>
                <FormControl component="fieldset" fullWidth>
                    <RadioGroup row value={value ?? ''} onChange={(e) => onChange && onChange(q.id, e.target.value)} sx={{ flexWrap: 'wrap', gap: 1 }}>
                        {(q.options || []).map((opt, idx) =>
                            opt?.text ? (
                                <FormControlLabel
                                    key={idx}
                                    value={`${idx}`}
                                    control={<Radio />}
                                    label={opt?.text ?? ''}
                                    sx={{ display: 'flex', justifyContent: 'flex-start', '& .MuiFormControlLabel-label': { color: 'black', fontSize: '14px',wordBreak: 'break-word', overflowWrap: 'anywhere', whiteSpace: 'pre-wrap',textAlign:"left" }, m: 0 }}
                                />
                            ) : (
                                ''
                            )
                        )}
                    </RadioGroup>
                </FormControl>
            </Paper>
        ) : (
            ''
        );
    }

    if (q.type === 'MULTIPLE_CHOICE_MULTI') {
        const selected = Array.isArray(value) ? value : [];
        const toggle = (idx) => {
            const has = selected.includes(idx);
            const next = has ? selected.filter((i) => i !== idx) : [...selected, idx];
            if (onChange) onChange(q.id, next);
        };
        return q.question ? (
            <Paper variant="outlined" sx={{ p: { xs: 1.25, md: 1.5 }, mb: 1.25 }}>
                <Typography sx={{ mb: 1, wordBreak: 'break-word', overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}>{q.question}</Typography>
                <FormControl component="fieldset" fullWidth>
                    <Stack direction="row" spacing={2} flexWrap="wrap">
                        {(q.options || []).map((opt, idx) =>
                            opt?.text ? (
                                <FormControlLabel
                                    key={idx}
                                    control={<Checkbox checked={selected.includes(idx)} onChange={() => toggle(idx)} />}
                                    label={opt?.text ?? ''}
                                    sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: "center", '& .MuiFormControlLabel-label': { color: 'black', fontSize: '14px',wordBreak: 'break-word', overflowWrap: 'anywhere', whiteSpace: 'pre-wrap',textAlign:"left" }, m: 0, ml: '0px !important' }}
                                />
                            ) : (
                                ''
                            )
                        )}
                    </Stack>
                </FormControl>
            </Paper>
        ) : (
            ''
        );
    }

    return q.question ? (
        <Paper variant="outlined" sx={{ p: { xs: 1.25, md: 1.5 }, mb: 1.25 }}>
            <Typography sx={{ mb: 1, wordBreak: 'break-word', overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}>{q.question}</Typography>
            <TextField size="small" placeholder="Type your answer" fullWidth value={value ?? ''} onChange={(e) => onChange && onChange(q.id, e.target.value)} sx={{ '& .MuiOutlinedInput-root': { backgroundColor: '#FFFFFF' } }} />
        </Paper>
    ) : (
        ''
    );
};
