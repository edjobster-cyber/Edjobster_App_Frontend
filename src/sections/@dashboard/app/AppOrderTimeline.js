import PropTypes from 'prop-types';
import { Typography, CardHeader, CardContent, Chip, Stack, Box } from '@mui/material';
import { Timeline, TimelineDot, TimelineItem, TimelineContent, TimelineSeparator, TimelineConnector } from '@mui/lab';
import { fDateTime } from '../../../utils/formatTime';
import Iconify from '../../../components/Iconify';

// ----------------------------------------------------------------------

AppOrderTimeline.propTypes = {
  title: PropTypes.string,
  subheader: PropTypes.string,
  list: PropTypes.array.isRequired,
};

export default function AppOrderTimeline({ title, subheader, list, ...other }) {
  // Support both flat lists and the nested shape where each item contains a `data` array
  const events = Array.isArray(list)
    ? list.reduce((acc, curr) => {
        if (Array.isArray(curr?.data)) return acc.concat(curr.data);
        acc.push(curr);
        return acc;
      }, [])
    : [];
  return (
    <Box {...other}>
      <CardHeader
        title={title}
        subheader={subheader}
        subheaderTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
      />

      <CardContent
        sx={{
          '& .MuiTimelineItem-missingOppositeContent:before': {
            display: 'none',
          },
          maxHeight: 425,
          overflow: 'auto',
          '&::-webkit-scrollbar': {
            width: '6px',
          },
          '&::-webkit-scrollbar-track': {
            background: '#f1f1f1',
            borderRadius: '4px',
          },
          '&::-webkit-scrollbar-thumb': {
            background: '#888',
            borderRadius: '4px',
            '&:hover': {
              background: '#555',
            },
          },
          p: 2,
        }}
      >
        <Timeline sx={{ pl: 0, minHeight: 'min-content' }}>
          {events.map((item, index) => (
            <OrderItem key={`${item?.id || index}`}
              item={item}
              isLast={index === events.length - 1}
              index={index}
            />
          ))}
        </Timeline>
      </CardContent>
    </Box>
  );
}

// ----------------------------------------------------------------------

OrderItem.propTypes = {
  isLast: PropTypes.bool,
  item: PropTypes.shape({
    time: PropTypes.oneOfType([PropTypes.instanceOf(Date), PropTypes.string, PropTypes.number]),
    date: PropTypes.oneOfType([PropTypes.instanceOf(Date), PropTypes.string, PropTypes.number]),
    title: PropTypes.string,
    type: PropTypes.string,
    subtitle: PropTypes.string,
    count: PropTypes.number,
    totle: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  }),
  index: PropTypes.number,
};

function OrderItem({ item, isLast, index = 0 }) {
  const title = item?.title || '';
  const subtitle = item?.subtitle || '';
  const time = item?.time || item?.date || '';
  const count = item?.count ?? (item?.totle ? Number(item.totle) : undefined);
  const paletteByIndex = ['primary', 'success', 'info', 'warning', 'error'];
  const iconsByIndex = [
    'mdi:file-document-outline',
    'mdi:account-group-outline',
    'mdi:calendar-month-outline',
    'mdi:star-outline',
    'mdi:account-check-outline',
  ];
  const dotColor = paletteByIndex[index % paletteByIndex.length];
  const iconName = iconsByIndex[index % iconsByIndex.length];
  const formattedTime = time instanceof Date ? fDateTime(time) : String(time);
  return (
    <TimelineItem>
      <TimelineSeparator>
        <TimelineDot color={dotColor} sx={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Iconify icon={iconName} width={20} />
        </TimelineDot>
        {isLast ? null : <TimelineConnector sx={{ bgcolor: 'divider' }} />}
      </TimelineSeparator>

      <TimelineContent>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 0.25 }}>
          <Typography variant="subtitle1" sx={{ color: 'primary.main', fontWeight: 600 }}>{title}</Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {formattedTime}
          </Typography>
        </Stack>

        {subtitle && (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {subtitle}
          </Typography>
        )}

        {!!count && (
          <Chip
            size="small"
            label={`${count} ${count === 1 ? 'item' : 'items'}`}
            variant="outlined"
            sx={{ mt: 1, bgcolor: 'action.hover', borderColor: 'transparent' }}
          />
        )}
      </TimelineContent>
    </TimelineItem>
  );
}
