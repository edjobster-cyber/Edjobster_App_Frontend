import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Avatar
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { useNavigate } from "react-router-dom";

// Simple Payment Success Dialog
export default function PaymentSuccessDialog({
  open,
  onClose,
  amount,
  currency = "INR"
}) {
  const navieget = useNavigate()
  // const amountFormatted = new Intl.NumberFormat("en-IN", {
  //   style: "currency",
  //   currency,
  //   maximumFractionDigits: 2
  // }).format(amount / 100); // amount in paise

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ textAlign: "center" }}>
        <Avatar
          sx={{
            bgcolor: 'primary.main',
            width: 60,
            height: 60,
            margin: '0 auto',
            '& .MuiSvgIcon-root': {
              fontSize: 40,
              color: 'common.white'
            }
          }}
        >
          <CheckCircleIcon />
        </Avatar>
      </DialogTitle>

      <DialogContent sx={{ textAlign: 'center', px: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, mt: 2, color: 'text.primary' }}>
          Payment Successful
        </Typography>
        <Typography variant="body1" sx={{ mt: 2, color: 'text.secondary' }}>
          Your Payment has been completed successfully.
        </Typography>
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'center', pb: 3, px: 3, gap: 2 }}>
        <Button
          variant="outlined"
          onClick={onClose}
          sx={{
            color: 'text.primary',
            borderColor: 'divider',
            '&:hover': {
              borderColor: 'primary.main',
              bgcolor: 'action.hover'
            }
          }}
        >
          Close
        </Button>
        <Button
          variant="contained"
          onClick={() => navieget('/dashboard/app')}
          sx={{
            bgcolor: 'primary.main',
            '&:hover': {
              bgcolor: 'primary.dark'
            }
          }}
        >
          Go to Dashboard
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// // Example usage
// export function PaymentSuccessExample() {
//   const [successOpen, setSuccessOpen] = useState(false);

//   const triggerSuccess = () => {
//     // Simulate payment done
//     setSuccessOpen(true);
//   };

//   return (
//     <Box sx={{ p: 2 }}>
//       <Button variant="contained" onClick={triggerSuccess}>
//         Simulate Payment
//       </Button>

//       <PaymentSuccessDialog
//         open={successOpen}
//         onClose={() => setSuccessOpen(false)}
//         amount={49900} // ₹499.00
//       />
//     </Box>
//   );
// }
