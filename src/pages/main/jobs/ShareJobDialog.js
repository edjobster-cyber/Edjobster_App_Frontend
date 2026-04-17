import React, { useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Button,
  Box,
  Typography,
  Divider,
} from "@mui/material";
import FileCopyIcon from "@mui/icons-material/FileCopy";
import CloseIcon from "@mui/icons-material/Close";
import { CopyAll, Facebook, LinkedIn, Twitter, WhatsApp, X } from "@mui/icons-material";
import { useGetShortUrlQuery, useGetQrCodeQuery } from "../../../redux/services/jobs/JobShareServices";
import { showToast } from "../../../utils/toast";

export default function ShareJobDialog({ open, onClose, jobId }) {
  const appApi = process.env.REACT_APP_API_BASE_URL
  const { data: shortUrl, refetch: refetchShort } = useGetShortUrlQuery(jobId, { skip: !jobId });
  const { data: qrData, refetch: refetchQr } = useGetQrCodeQuery(jobId, { skip: !jobId });
  const JOB_URL = typeof window !== 'undefined' ? window.location.href : '';
  const qrSrc = (qrData?.qr_image_url || qrData?.qr_image || '');

  const shortLink = `${appApi}${shortUrl?.code}/`;
  console.log(shortLink);

  useEffect(() => {
    if (jobId) {
      refetchShort();
      refetchQr();
    }
  }, [jobId, open, refetchShort, refetchQr]);

  // Download QR image handler (blob-safe)
  const handleDownloadQR = async () => {
    try {
      let src = qrData?.qr_image_url || qrData?.qr_image;
      if (!src) throw new Error("No QR URL");

      // 🔥 Force HTTPS
      if (src.startsWith("http://")) {
        src = src.replace("http://", "https://");
      }

      const response = await fetch(src, { mode: "cors" });
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `qr-code-${jobId}.png`;
      link.click();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      showToast("error", "QR code download failed. Try again.");
    }
  };


  // Print QR image handler
  const handlePrintQR = () => {
    // Create a new window with just the QR image for printing
    const printWindow = window.open("", "Print QR", "width=400,height=400");
    if (printWindow) {
      const src = (qrData?.qr_image_url || qrData?.qr_image || '');
      printWindow.document.write(
        `<html><head><title>Print QR</title></head><body style='margin:0;display:flex;align-items:center;justify-content:center;height:100vh;'><img src='${src}' width='150' height='150' /></body></html>`
      );
      printWindow.document.close();
      printWindow.focus();
      printWindow.onload = function () {
        setTimeout(() => {
          printWindow.print();
          printWindow.close();
        }, 200);
      };
    }
  };

  const jobMessage = `${shortUrl?.company} is hiring for ${shortUrl?.title}. Know more about the job opening here: ${shortUrl?.long_url}`;

  // // Social share handlers
  const handleShareFacebook = () => {
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${shortUrl?.long_url}&hashtag=%23hiring`,
      '_blank'
    );
  };

  const handleShareLinkedIn = () => {
    const shareText = `🚀 New Job Posted!

  🔹 Position: Python Developer
  🔹 Company: pythonjobs
  🔹 Apply Now: ${shortUrl?.long_url}

  #hiring #jobs #career #edjobster`;

    const linkedInUrl = `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(
      shortUrl?.long_url
    )}&title=${encodeURIComponent("New Job Opening")}&summary=${encodeURIComponent(
      shareText
    )}`;

    window.open(linkedInUrl, "_blank");
  };

  const handleShareTwitter = () => {
    window.open(
      `https://twitter.com/intent/tweet?url=${encodeURIComponent(shortUrl?.long_url)}&text=${encodeURIComponent('Check out this job!')}`,
      '_blank'
    );
  };

  const handleShareWhatsApp = () => {

    window.open(
      `https://wa.me/?text=${encodeURIComponent(jobMessage)}`,
      "_blank"
    );
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(jobMessage);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth sx={{ height: '80%', alignSelf: 'center' }} >
      <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        Share this Job
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {/* Job Opening Link */}
        <Typography fontWeight={600} mb={1}>Job Opening Link</Typography>
        <Box display="flex" gap={1} mb={3}>
          <TextField fullWidth size="small" value={shortUrl?.long_url} />
          <IconButton onClick={() => { navigator.clipboard.writeText(shortUrl?.long_url); }}>
            <FileCopyIcon />
          </IconButton>
        </Box>

        {/* Short Link */}
        <Typography fontWeight={600} mb={1}>Short Link ✨</Typography>
        <Box display="flex" gap={1} mb={3}>
          {/* <TextField fullWidth size="small" value={shortUrl} /> */}
          <TextField fullWidth size="small" value={shortLink} />
          <IconButton onClick={() => { if (shortLink) navigator.clipboard.writeText(shortLink); }}>
            <FileCopyIcon />
          </IconButton>
        </Box>

        {/* QR Code */}
        <Typography fontWeight={600} mb={1}>QR Code ✨</Typography>

        <Box display="flex" justifyContent="center" mb={2}>
          <Box
            sx={{
              width: 180,
              height: 180,
              border: "1px solid #ddd",
              borderRadius: 2,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {/* <img ref={qrImgRef} src={qrUrl} alt="QR" /> */}
            {qrSrc && (
              <img src={qrSrc} alt="QR" width={150} height={150} />
            )}
          </Box>
        </Box>

        <Box display="flex" justifyContent="center" gap={3} mb={3}>
          <Button variant="outlined" onClick={handleDownloadQR}>Download</Button>
          <Button variant="outlined" onClick={handlePrintQR}>Print</Button>
        </Box>

        <Divider sx={{ my: 3 }} />

        {/* Job Mailbox */}
        {/* <Typography fontWeight={600} mb={1}>Job Mailbox</Typography>
        <Box display="flex" gap={1} mb={3}>
          <TextField fullWidth size="small" value={`${shortUrl?.code}@edjobster.com`} />
          <IconButton onClick={() => { if (shortLink) navigator.clipboard.writeText(`${shortUrl.code}@edjobster.com`); }}>
            <FileCopyIcon />
          </IconButton>
        </Box> */}

        {/* Share Job Opening Icons */}
        <Typography fontWeight={600} mb={1}>Share Job Opening</Typography>
        <Box display="flex" gap={2}>
          <Button variant="outlined" size="small" onClick={handleShareFacebook}><Facebook /></Button>
          <Button variant="outlined" size="small" onClick={handleShareLinkedIn}><LinkedIn /></Button>
          <Button variant="outlined" size="small" onClick={handleShareTwitter}><X /></Button>
          <Button variant="outlined" size="small" onClick={handleShareWhatsApp}><WhatsApp /></Button>
          <Button variant="outlined" size="small" onClick={handleCopy}><CopyAll /></Button>
        </Box>
      </DialogContent>

      <DialogActions>
        <Button variant="contained" onClick={onClose}>Done</Button>
      </DialogActions>
    </Dialog>
  );
}
