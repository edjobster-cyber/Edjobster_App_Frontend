import React, { useState } from "react";
import PropTypes from "prop-types";
import { useLocation, useNavigate } from "react-router-dom";
import { Card, CardContent, CardActions, Button, Typography, Box } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import { useLeadRegnretTokenMutation } from "../redux/services/login/LoginService";
import { showToast } from "../utils/toast";

const InvalideTosken = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const token = params.get("token");
  const [RegnretToken] = useLeadRegnretTokenMutation();
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSendNewActivationEmail = async () => {
    try {
      const response = await RegnretToken(token);
      console.log(response);
      if ((response?.data?.status === 200 || response?.data?.status === 201 || response?.data?.code === 200 || response?.data?.code === 201) && 
          response?.data?.msg?.includes('A new verification link has been sent to your email')) {
        setIsSuccess(true);
        showToast(response?.data?.msg || 'New activation email sent successfully');
      } else {
        // Show error toast with message from API or default message
        const errorMessage = response?.data?.msg || response?.error?.data?.message || 'Failed to send activation email';
        showToast(errorMessage);
      }
    } catch (error) {
      showToast(error?.data?.msg || error?.message || 'Failed to send activation email');
    }
  };
  return (
    <Box
      sx={{
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f5f7fb",
        p: 2,
      }}
    >
      <Card
        sx={{
          width: 400,
          textAlign: "center",
          p: 3,
          borderRadius: 4,
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        }}
      >
        <CardContent>
          {isSuccess ? (
            <CheckCircleIcon sx={{ fontSize: 60, color: "#4caf50", mb: 1 }} />
          ) : (
            <ErrorIcon sx={{ fontSize: 60, color: "#f44336", mb: 1 }} />
          )}

          <Typography variant="h5" fontWeight={600} gutterBottom>
            {isSuccess ? "Email Sent Successfully" : "Activation Link Expired"}
          </Typography>

          <Typography variant="body1" sx={{ color: "#555", mt: 1 }}>
            {isSuccess
              ? "We've sent you a new email with a link to set your password and start using EdJobster ATS app. Please check your inbox."
              : "Your activation link has expired for security reasons. Please request a new activation email to set your password and start using EdJobster ATS app."}
          </Typography>
        </CardContent>

        <CardActions sx={{ justifyContent: "center", mt: 2 }}>
          {isSuccess ? (
            <Button
              variant="contained"
              sx={{ textTransform: "none", borderRadius: 2, px: 4 }}
              onClick={() => {
              navigate("/login", { replace: true });
              window.location.reload();
            }}
              >
              Back to Sign in
            </Button>
          ) : (
            <Button
              variant="contained"
              sx={{ textTransform: "none", borderRadius: 2, px: 4 }}
              onClick={handleSendNewActivationEmail}
            >
              Send New Activation Email
            </Button>
          )}
        </CardActions>

        {!isSuccess && (
          <Typography
            variant="body2"
            sx={{ mt: 2, color: "#444", cursor: "pointer" }}
            onClick={() => {
              navigate("/login", { replace: true });
              window.location.reload();
            }}
          >
            Back to Sign in
          </Typography>
        )}
      </Card>
    </Box>
  );
}

export default InvalideTosken;
