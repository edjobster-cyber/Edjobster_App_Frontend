import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
// @mui
import { Grid, Card, Typography, Box, keyframes } from '@mui/material';
// components
import { alpha } from '@mui/material/styles';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import Iconify from '../../../components/Iconify';
// ----------------------------------------------------------------------

/**
 * AppKpiMiniCards
 *
 * A reusable dashboard section that displays a row/grid of KPI mini-cards
 * using the same visual style as other widgets in this folder.
 *
 * Usage example:
 * <AppKpiMiniCards
 *   title="Hiring KPIs"
 *   items=[
 *     { title: 'Active Jobs', total: 16, icon: 'eva:briefcase-fill', color: 'primary' },
 *     { title: 'Open Positions', total: 8, icon: 'eva:target-fill', color: 'info' },
 *   ]
 * />
 */

AppKpiMiniCards.propTypes = {
    title: PropTypes.string,
    subheader: PropTypes.string,
    items: PropTypes.arrayOf(
        PropTypes.shape({
            title: PropTypes.string.isRequired,
            total: PropTypes.number.isRequired,
            icon: PropTypes.string,
            color: PropTypes.string,
        })
    ),
    // Grid spacing between items
    spacing: PropTypes.number,
};

const fadeIn = keyframes`
  from { opacity: 0; animation-duration: 5s; }
  to { opacity: 1; animation-duration: 15s; }
`;

export default function AppKpiMiniCards({ items = [] }) {
    const [animate, setAnimate] = useState(false);
    const cards = 100 / items.length;
    
    useEffect(() => {
        // Trigger animation when items change
        setAnimate(true);
        const timer = setTimeout(() => setAnimate(false), 500);
        return () => clearTimeout(timer);
    }, [items]);
    
    return (
        // <Grid container spacing={spacing}>
        <Grid display="flex" flexDirection="row" gap={2} width="100%" justifyContent="space-between" alignItems="center" flexWrap="wrap">
            {items.map((item, index) => (
                <Grid
                    key={`${item.title}-${index}`}
                    item
                    xs={12}
                    sm={6}
                    md={4}
                    lg={2}
                    display="flex"
                    sx={{
                        // width: { xs: '100%', sm: `calc(100% / ${items.length})` },
                        width: `${cards}%`,

                        minWidth: 200,
                        // maxWidth: 320,
                        flex: 1,
                    }}
                    justifyContent="center"
                    alignItems="center"
                >
                    <Card
                        sx={{
                            py: 2,
                            px: 3,
                            boxShadow: 0,
                            textAlign: 'center',
                            color: (theme) => theme.palette[item.color].darker,
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 2,
                            ...item.sx,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            width: '100%',
                            height: "130px",
                            animation: animate ? `${fadeIn} 0.5s ease-out forwards` : 'opacity 0.5s ease-out forwards',
                            opacity: 1, // Ensure cards are visible by default
                        }}
                        {...item}
                    >
                        <Box width="100%" height="100%" display="flex" alignItems="flex-start" flexDirection="column">
                            {/* <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}> */}
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', width: "100%" }}>
                                <Typography variant="subtitle2" sx={{ opacity: 0.72 }}>
                                    {item.title}
                                </Typography>
                                <Box sx={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: '20%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    backgroundColor: (theme) => alpha(theme.palette[item.color].main, 0.16),
                                }}>
                                    <Iconify icon={item.icon} width={24} height={24} color={(theme) => theme.palette[item.color].main} />
                                </Box>
                            </Box>
                            <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap:1 }}>
                                <Typography variant="h5" textAlign="start">{item.total}</Typography>
                                <Box sx={{display:"flex", gap:0.5, alignItems:"center" }}>
                                    {(item?.percentage ?? null) !== null && !Number.isNaN(item.percentage) && (
                                        item.percentage >= 0 ? (
                                            <TrendingUpIcon width="15px" sx={{ color: 'green', width: "15px" }} />
                                        ) : (
                                            <TrendingDownIcon width="15px" sx={{ color: 'red', width: "15px" }} />
                                        )
                                    )}
                                    {(item?.percentage ?? null) !== null && !Number.isNaN(item.percentage) && (
                                        <Typography variant="caption" sx={{ color: item.percentage >= 0 ? 'green' : 'red' }}>
                                            {Math.abs(item.percentage)}%
                                        </Typography>
                                    )}
                                    {Boolean(item?.time) && (
                                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                            &nbsp;vs {item?.time}
                                        </Typography>
                                    )}
                                </Box>
                            </Box>
                            {/* </Box> */}
                        </Box>
                    </Card>
                </Grid>
            ))}
        </Grid>
    );
}


