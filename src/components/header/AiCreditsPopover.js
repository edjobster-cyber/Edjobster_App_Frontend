import React from 'react';
import { Popover, Box, Typography, Button, LinearProgress, Divider, List, ListItem, ListItemIcon, ListItemText, Stack } from '@mui/material';
import { Bolt, Description, Search, QuestionAnswer, CalendarMonth, CreditCard } from '@mui/icons-material';
import moment from 'moment';
import { useNavigate } from 'react-router-dom';

const AiCreditsPopover = ({ open, anchorEl, onClose, creditHistory, subscriptionData }) => {
    const navigate = useNavigate();

    const totalCredits = creditHistory?.total_credit || 0;
    const usedCredits = creditHistory?.used_credit || 0;
    const remainingCredits = Math.max(0, creditHistory?.available_credit || 0);
    const progress = totalCredits > 0 ? (remainingCredits / totalCredits) * 100 : 0;
    const renewalDate = subscriptionData?.data?.end_date ? moment(subscriptionData.data.end_date).format("MMM D, YYYY") : "N/A";

    const handleBuyMore = () => {
        onClose();
        navigate('/dashboard/bills/?tab=1'); // Navigate to Purchase Credits tab
    };

    const handleViewUsage = () => {
        onClose();
        navigate('/dashboard/bills/?tab=2'); // Navigate to Usage History tab
    };

    return (
        <Popover
            open={open}
            anchorEl={anchorEl}
            onClose={onClose}
            anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right',
            }}
            transformOrigin={{
                vertical: 'top',
                horizontal: 'right',
            }}
            PaperProps={{
                sx: {
                    width: 320,
                    borderRadius: 3,
                    boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.15)',
                    mt: 1.5,
                    overflow: 'hidden'
                }
            }}
        >
            <Box sx={{ p: 2.5 }}>
                {/* Header */}
                <Stack direction="row" spacing={1.5} alignItems="flex-start" mb={3}>
                    <Bolt sx={{ color: '#fbbf24', fontSize: 28 }} />
                    <Box>
                        <Typography variant="h6" fontWeight={700} lineHeight={1.2}>
                            AI Credits
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Powering your AI features
                        </Typography>
                    </Box>
                </Stack>

                {/* Credits Display */}
                <Box sx={{ textAlign: 'center', mb: 3 }}>
                    <Typography variant="h3" fontWeight={700} color="text.primary">
                        {remainingCredits}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        credits remaining
                    </Typography>
                </Box>

                {/* Progress Bar */}
                <Box sx={{ mb: 1 }}>
                    <LinearProgress
                        variant="determinate"
                        value={progress}
                        sx={{
                            height: 8,
                            borderRadius: 4,
                            bgcolor: '#e0e0e0',
                            '& .MuiLinearProgress-bar': {
                                bgcolor: '#5c6bc0',
                                borderRadius: 4,
                            }
                        }}
                    />
                </Box>
                <Stack direction="row" justifyContent="space-between" mb={3}>
                    <Typography variant="caption" color="text.secondary">
                        {remainingCredits} remaining
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        {totalCredits} total
                    </Typography>
                </Stack>

                <Divider sx={{ mb: 2 }} />

                {/* Feature Costs List */}
                <List dense disablePadding>
                    <ListItem disablePadding sx={{ mb: 1.5 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                            <Description fontSize="small" color="action" />
                        </ListItemIcon>
                        <ListItemText
                            primary="Generate Job Description"
                            primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                        />
                        <Typography variant="body2" fontWeight={600}>
                            1 cr.
                        </Typography>
                    </ListItem>

                    <ListItem disablePadding sx={{ mb: 1.5 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                            <Search fontSize="small" color="action" />
                        </ListItemIcon>
                        <ListItemText
                            primary="AI Assessment"
                            primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                        />
                        <Typography variant="body2" fontWeight={600}>
                            2 cr.
                        </Typography>
                    </ListItem>

                    <ListItem disablePadding sx={{ mb: 1.5 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                            <QuestionAnswer fontSize="small" color="action" />
                        </ListItemIcon>
                        <ListItemText
                            primary="Resume Extract"
                            primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                        />
                        <Typography variant="body2" fontWeight={600}>
                            3 cr.
                        </Typography>
                    </ListItem>
                    <ListItem disablePadding sx={{ mb: 1.5 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                            <QuestionAnswer fontSize="small" color="action" />
                        </ListItemIcon>
                        <ListItemText
                            primary="Assessment Chake"
                            primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                        />
                        <Typography variant="body2" fontWeight={600}>
                            2 cr.
                        </Typography>
                    </ListItem>
                    <ListItem disablePadding sx={{ mb: 1.5 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                            <QuestionAnswer fontSize="small" color="action" />
                        </ListItemIcon>
                        <ListItemText
                            primary="Rjms"
                            primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                        />
                        <Typography variant="body2" fontWeight={600}>
                            2 cr.
                        </Typography>
                    </ListItem>
                </List>

                <Divider sx={{ my: 2 }} />

                {/* Renewal Info */}
                <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
                    <CalendarMonth fontSize="small" color="action" />
                    <Typography variant="body2" color="text.secondary">
                        Credits renew on <Box component="span" fontWeight={600} color="text.primary">{renewalDate}</Box>
                    </Typography>
                </Stack>

                {/* Action Button */}
                <Button
                    fullWidth
                    variant="contained"
                    startIcon={<CreditCard />}
                    onClick={handleBuyMore}
                    sx={{
                        bgcolor: '#5c6bc0',
                        borderRadius: 2,
                        textTransform: 'none',
                        fontWeight: 600,
                        '&:hover': { bgcolor: '#3f51b5' },
                        mb: 2
                    }}
                >
                    Buy More AI Credits
                </Button>

                {/* View History Link */}
                <Box sx={{ textAlign: 'center' }}>
                    <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
                        onClick={handleViewUsage}
                    >
                        View usage history →
                    </Typography>
                </Box>
            </Box>
        </Popover>
    );
};

export default AiCreditsPopover;
