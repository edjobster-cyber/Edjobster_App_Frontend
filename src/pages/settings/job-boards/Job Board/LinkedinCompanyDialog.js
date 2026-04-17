import React, { useEffect, useState } from "react";
import PropTypes from 'prop-types';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Box,
  TextField,
  Button,
  IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useCreateLinkedInCompanyMutation, useGetLinkedInCompanyQuery } from "../../../../redux/services/settings/linkedinCompanyService";

export default function LinkedinCompanyDialog({
  open,
  handleClose,
  loading,
  onSuccess,
}) {
  LinkedinCompanyDialog.propTypes = {
    open: PropTypes.bool.isRequired,
    handleClose: PropTypes.func.isRequired,
    loading: PropTypes.bool,
    onSuccess: PropTypes.func,
  };
  LinkedinCompanyDialog.defaultProps = {
    loading: false,
    onSuccess: () => {},
  };
    const [companyId, setCompanyId] = useState('')
    const [saveCompanyId, { isLoading }] = useCreateLinkedInCompanyMutation()
    const { data: linkedInResponse } = useGetLinkedInCompanyQuery();

    // Set initial company ID when data is available
    useEffect(() => {
      if (linkedInResponse?.[0]?.linkding_id) {
        setCompanyId(linkedInResponse[0].linkding_id);
      }
    }, [linkedInResponse]);

    const handleSave = async () => {
      if (!companyId.trim()) return;
      
      try {
        await saveCompanyId({ linkding_id:companyId }).unwrap()
        onSuccess?.()
        handleClose()
      } catch (error) {
        console.error('Failed to save LinkedIn Company ID:', error)
        // You can add error toast/notification here if needed
      }
    }
  return (
    <Dialog open={open} onClose={!loading ? handleClose : null} maxWidth="sm" fullWidth>
      {/* HEADER */}
      <DialogTitle
        sx={{ m: 0, p: 2, borderBottom: "1px solid rgba(0,0,0,0.12)" }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            LinkedIn
          </Typography>
          <IconButton
            aria-label="close"
            onClick={handleClose}
            disabled={loading}
            sx={{ color: (theme) => theme.palette.grey[500] }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      {/* CONTENT */}
      <DialogContent dividers>
        <Box sx={{ py: 1 }}>
          <Typography variant="body2" color="text.secondary" paragraph>
            The LinkedIn Limited Listings integration lets you post job openings on LinkedIn
            from Zoho Recruit and expand your reach for free.
          </Typography>

          <ul style={{ paddingLeft: "20px", marginTop: 0 }}>
            <li>
              <Typography variant="body2">
                Provide your LinkedIn company ID to start posting your jobs.
              </Typography>
            </li>
            <li>
              <Typography variant="body2">
                The LinkedIn Company ID is a string of numbers, unique to your company.{" "}
                <a
                  href="https://www.linkedin.com/help/linkedin/answer/40105"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "#2065D1" }}
                >
                  Find your Company ID.
                </a>
              </Typography>
            </li>
          </ul>

          <TextField
            fullWidth
            label="LinkedIn Company ID"
            value={companyId}
            onChange={(e) => setCompanyId(e.target.value)}
            sx={{ mt: 2 }}
            disabled={isLoading}
            helperText={linkedInResponse?.[0]?.company_name ? `Connected to: ${linkedInResponse[0].company_name}` : ''}
          />
        </Box>
      </DialogContent>

      {/* ACTION BUTTONS */}
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} color="inherit" disabled={isLoading}>
          Cancel
        </Button>

        <Button
          onClick={handleSave}
          variant="contained"
          disabled={isLoading || !companyId.trim()}
        >
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}
