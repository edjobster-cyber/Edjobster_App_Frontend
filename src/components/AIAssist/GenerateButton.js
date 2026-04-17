import React from "react";
import { Button, Box, Typography } from "@mui/material";
import { AutoAwesome, Bolt, ReportProblem } from "@mui/icons-material";

const GenerateButton = ({ onClick, size = 'medium', label = 'Generate JD', credits = 0, cost = 1 }) => {
  const isDanger = credits < cost;

  return (
    <Button
      onClick={onClick}
      size={size}
      disableElevation
      sx={{
        borderRadius: "8px",
        background: isDanger ? "#fef2f2" : "#f5f3ff",
        border: `1px solid ${isDanger ? "#fca5a5" : "#ddd6fe"}`,
        padding: size === 'small' ? "4px 12px" : "6px 16px",
        fontWeight: 600,
        fontSize: size === 'small' ? "13px" : "14px",
        textTransform: "none",
        color: isDanger ? "#ef4444" : "#1e1b4b",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        '&:hover': {
          backgroundColor: isDanger ? "#fee2e2" : "#ede9fe",
        }
      }}
    >
      {isDanger ? (
        <ReportProblem sx={{ fontSize: size === 'small' ? "16px" : "18px", color: "#ef4444" }} />
      ) : (
        <AutoAwesome sx={{ fontSize: size === 'small' ? "16px" : "18px", color: "#6366f1" }} />
      )}

      {label}

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          backgroundColor: isDanger ? "#fee2e2" : "#ede9fe",
          borderRadius: "12px",
          padding: "2px 8px",
          ml: 1
        }}
      >
        <Bolt sx={{ fontSize: size === 'small' ? "14px" : "16px", color: isDanger ? "#ef4444" : "#6366f1" }} />
        <Typography
          variant="caption"
          sx={{
            fontWeight: 600,
            color: isDanger ? "#ef4444" : "#6366f1",
            ml: 0.5
          }}
        >
          {isDanger ? credits : cost} credits
        </Typography>
      </Box>
    </Button>
  );
};

export default GenerateButton;
