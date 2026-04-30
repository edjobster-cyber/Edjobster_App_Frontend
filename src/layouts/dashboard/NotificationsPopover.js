import PropTypes from 'prop-types';
import { noCase } from 'change-case';
import { useState, useRef, useEffect } from 'react';
import { toast } from 'react-toastify';
// @mui
import {
  Box,
  List,
  Badge,
  Button,
  Avatar,
  Divider,
  Typography,
  IconButton,
  ListItemText,
  ListSubheader,
  ListItemAvatar,
  ListItemButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton as MuiIconButton,
} from '@mui/material';
// services
import { notificationService } from '../../services/notificationService';
// utils
import { fToNow } from '../../utils/formatTime';
// components
import Iconify from '../../components/Iconify';
import Scrollbar from '../../components/Scrollbar';
import MenuPopover from '../../components/MenuPopover';
import CustomTooltip from '../../components/CustomTooltip';

// ----------------------------------------------------------------------


export default function NotificationsPopover() {
  const anchorRef = useRef(null);

  const [notifications, setNotifications] = useState([]);

  const fetchNotifications = async () => {
    try {
      const data = await notificationService.getNotifications();
      // Map backend fields to frontend expected fields
      const formatted = data.map(n => ({
        id: n.id,
        title: n.title,
        description: n.message,
        type: n.todo_type,
        createdAt: new Date(n.created_at),
        isUnRead: !n.is_read,
        relatedData: n.related_data
      }));

      setNotifications(formatted);
    } catch (error) {
      console.error("Failed to fetch notifications", error);
    }
  };

  useEffect(() => {
    // Debug toast to verify system is active
    // toast.success("Reminder system initialized", { position: "top-center", autoClose: 2000 });

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000); // Poll every minute
    return () => clearInterval(interval);
  }, []);

  const totalUnRead = notifications.filter((item) => item.isUnRead === true).length;

  const [open, setOpen] = useState(null);
  const [selectedNotification, setSelectedNotification] = useState(null);

  const handleOpen = (event) => {
    setOpen(event.currentTarget);
  };

  const handleClose = () => {
    setOpen(null);
  };

  const handleMarkAllAsRead = async () => {
    try {
      await Promise.all(notifications.filter(n => n.isUnRead).map(n => notificationService.markAsRead(n.id)));
      fetchNotifications();
    } catch (error) {
      console.error("Failed to mark all as read", error);
    }
  };

  return (
    <>
      <IconButton
        ref={anchorRef}
        color={open ? 'primary' : 'default'}
        onClick={handleOpen}
        sx={{ width: 40, height: 40 }}
      >
        <Badge badgeContent={totalUnRead} color="error">
          <Iconify icon="eva:bell-fill" width={20} height={20} />
        </Badge>
      </IconButton>

      <MenuPopover
        open={Boolean(open)}
        anchorEl={open}
        onClose={handleClose}
        sx={{ width: 360, p: 0, mt: 1.5, ml: 0.75 }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', py: 2, px: 2.5 }}>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="subtitle1">Notifications</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              You have {totalUnRead} unread messages
            </Typography>
          </Box>

          {totalUnRead > 0 && (
            <CustomTooltip text=" Mark all as read"  >
              <IconButton color="primary" onClick={handleMarkAllAsRead}>
                <Iconify icon="eva:done-all-fill" width={20} height={20} />
              </IconButton>
            </CustomTooltip>
          )}
        </Box>

        <Divider sx={{ borderStyle: 'dashed' }} />

        <Scrollbar sx={{ height: { xs: 340, sm: 'auto' } }}>
          {notifications.filter(n => n.isUnRead).length > 0 && (
            <List
              disablePadding
              subheader={
                <ListSubheader disableSticky sx={{ py: 1, px: 2.5, typography: 'overline' }}>
                  New
                </ListSubheader>
              }
            >
              {notifications.filter(n => n.isUnRead).map((notification) => (
                <NotificationItem key={notification.id} notification={notification} onView={() => setSelectedNotification(notification)} />
              ))}
            </List>
          )}

          {notifications.filter(n => !n.isUnRead).length > 0 && (
            <List
              disablePadding
              subheader={
                <ListSubheader disableSticky sx={{ py: 1, px: 2.5, typography: 'overline' }}>
                  Before that
                </ListSubheader>
              }
            >
              {notifications.filter(n => !n.isUnRead).map((notification) => (
                <NotificationItem key={notification.id} notification={notification} onView={() => setSelectedNotification(notification)} />
              ))}
            </List>
          )}

          {notifications.length === 0 && (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                No notifications found
              </Typography>
            </Box>
          )}
        </Scrollbar>


      </MenuPopover>

      <Dialog open={Boolean(selectedNotification)} onClose={() => setSelectedNotification(null)} maxWidth="sm" fullWidth>
        <DialogTitle>{selectedNotification?.title}</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body1" sx={{ mb: 2 }}>
            {selectedNotification?.description}
          </Typography>

          {selectedNotification?.relatedData && (
            <Box sx={{ mt: 2, p: 2, bgcolor: 'background.neutral', borderRadius: 1 }}>
              <Typography variant="subtitle2" sx={{ mb: 1, textTransform: 'uppercase', color: 'text.secondary' }}>
                {selectedNotification.type} Details
              </Typography>

              {Object.entries(selectedNotification.relatedData).map(([key, value]) => {
                // Allow arrays only if they contain basic values (strings/numbers)
                if (typeof value === 'object' && !Array.isArray(value)) return null;
                if (Array.isArray(value) && !value.every(item => typeof item === 'string' || typeof item === 'number')) return null;
                if (!value) return null;
                if (['id', 'owner', 'host', 'company', 'candidate', 'contact_name_candidate', 'todo_type', 'created_at', 'updated', 'updated_at', 'completed', 'job', 'contact_name_contact'].includes(key)) return null;

                return (
                  <Typography key={key} variant="body2" sx={{ mb: 0.5 }}>
                    <strong>{noCase(key)}:</strong> {String(value)}
                  </Typography>
                );
              })}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedNotification(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

// ----------------------------------------------------------------------

NotificationItem.propTypes = {
  notification: PropTypes.shape({
    // createdAt: PropTypes.instanceOf(Date),
    id: PropTypes.string,
    isUnRead: PropTypes.bool,
    title: PropTypes.string,
    description: PropTypes.string,
    type: PropTypes.string,
    avatar: PropTypes.any,
  }),
  onView: PropTypes.func,
};

function NotificationItem({ notification, onView }) {
  const { avatar, title } = renderContent(notification);

  const handleRead = async () => {
    if (notification.isUnRead) {
      try {
        await notificationService.markAsRead(notification.id);
        // We could just update local state, but fetching again is safer
      } catch (error) {
        console.error("Failed to mark as read", error);
      }
    }
    if (onView) {
      onView();
    }
  };

  return (
    <ListItemButton
      onClick={handleRead}
      sx={{
        py: 1.5,
        px: 2.5,
        mt: '1px',
        ...(notification.isUnRead && {
          bgcolor: 'action.selected',
        }),
      }}
    >
      <ListItemAvatar>
        <Avatar sx={{ bgcolor: 'background.neutral' }}>{avatar}</Avatar>
      </ListItemAvatar>
      <ListItemText
        primary={title}
        secondary={
          <Typography
            variant="caption"
            sx={{
              mt: 0.5,
              display: 'flex',
              alignItems: 'center',
              color: 'text.disabled',
            }}
          >
            <Iconify icon="eva:clock-outline" sx={{ mr: 0.5, width: 16, height: 16 }} />
            {fToNow(notification.createdAt)}
          </Typography>
        }
      />
    </ListItemButton>
  );
}

// ----------------------------------------------------------------------

function renderContent(notification) {
  const title = (
    <Typography variant="subtitle2">
      {notification.title}
      <Typography component="span" variant="body2" sx={{ color: 'text.secondary' }}>
        &nbsp; {noCase(notification.description)}
      </Typography>
    </Typography>
  );

  if (notification.type === 'TASKS') {
    return {
      avatar: <Iconify icon="eva:checkmark-square-fill" width={24} height={24} />,
      title,
    };
  }
  if (notification.type === 'EVENTS') {
    return {
      avatar: <Iconify icon="eva:calendar-fill" width={24} height={24} />,
      title,
    };
  }
  if (notification.type === 'CALLS') {
    return {
      avatar: <Iconify icon="eva:phone-fill" width={24} height={24} />,
      title,
    };
  }
  return {
    avatar: notification.avatar ? <img alt={notification.title} src={notification.avatar} /> : <Iconify icon="eva:bell-fill" width={24} height={24} />,
    title,
  };
}
