import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Typography,
  TextField,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
  Divider,
  Grid,
  IconButton,
  CircularProgress,
  Chip,
  FormControl,
  InputLabel,
} from "@mui/material";
import {
  Mail,
  Visibility,
  VisibilityOff,
  TrendingUpOutlined,
  ShieldOutlined,
} from "@mui/icons-material";
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import edjobster09 from "../assets/images/edjobster09.png";
import soc2Logo from "../assets/images/soc2-logo.webp";
import gdprLogo from "../assets/images/gdpr-logo.png";
import iso27001Logo from "../assets/images/iso27001-logo.png";
import { useAddLoginMutation, useLeadCaptureMutation, useLazyLeadVerifyQuery, useLeadCreateTrialUserMutation } from "../redux/services/login/LoginService";
import { showToast } from "../utils/toast";
import { useForgotPasswordMailMutation } from "../redux/services/forgotpassword/forgotPasswordServices";
import { useResetPasswordMutation } from "../redux/services/resetpassword/resetPasswordServices";
import InvalideTosken from "./InvalideTosken";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [designation, setDesignation] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [isCreatePassword, setIsCreatePassword] = useState(false);

  useEffect(() => {
    if (emailInputRef.current) {
      emailInputRef.current.focus();
    }
  }, []);
  const [isResetPassword, setIsResetPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const emailInputRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [autoLoginLoading, setAutoLoginLoading] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [couponDialogOpen, setCouponDialogOpen] = useState(false);
  const [isForgot, setIsForgot] = useState(false);
  const [phone, setPhone] = useState("");
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [leadToken, setLeadToken] = useState("");
  const [signUpConfirmation, setSignUpConfirmation] = useState(false);
  const [invalidToken, setInvalidToken] = useState(false);

  const [AddLogin] = useAddLoginMutation();
  const [leadCapture] = useLeadCaptureMutation();
  const [sendForgotPasswordMail] = useForgotPasswordMailMutation();
  const [triggerLeadVerify] = useLazyLeadVerifyQuery();
  const [createTrialUser] = useLeadCreateTrialUserMutation();
  const [resetPassword] = useResetPasswordMutation();



  // Set isSignUp or isResetPassword based on URL query params
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const createPassword = params.get("iscreatepassword");
    const resetpassword = params.get("resetpassword");
    const token = params.get("token");
    const assesstoken =params.get("assesstoken");

    // Handle assesstoken for direct login
    if (assesstoken) {
      (async () => {
        setAutoLoginLoading(true);
        try {
          // Call login API with the assessment token
          const data = await AddLogin({ token: assesstoken, site: "is_app_site" }).unwrap();
          localStorage.setItem("globalUser", JSON.stringify(data));
          showToast("success", "Logged in successfully");
          navigate("/");
        } catch (err) {
          const msg = err?.data?.msg || err?.error || err?.message || "Invalid or expired token";
          showToast("error", msg);
          // setInvalidToken(true);
        } finally {
          setAutoLoginLoading(false);
        }
      })();
      return;
    }

    // Handle reset password flow
    if (token && resetpassword) {
      setLeadToken(token);
      setIsResetPassword(true);
      setIsSignUp(false);
      setIsForgot(false);
      return;
    }

    if (token && cardSubheader) {
      setLeadToken(token);
      (async () => {
        try {
          const res = await triggerLeadVerify(token).unwrap();
          const data = res?.data || res;
          const lead = data?.lead || {};
          if (data?.valid) {
            if (lead.fullname) setFullName(lead.fullname);
            if (lead.company) setCompanyName(lead.company);
            if (lead.email) setEmail(lead.email);
            if (lead.phone) setPhone(lead.phone);
            if (lead.designation) setDesignation(lead.designation);
            setIsSignUp(true);
            setIsForgot(false);
            setIsCreatePassword(true);
          } else {
            showToast("error", data?.msg || "Invalid link");
            setIsSignUp(false);
            setIsCreatePassword(false);
            setLeadToken("");
            setInvalidToken(true);
            // navigate("/login", { replace: true });
          }
        } catch (e) {
          const msg = e?.data?.msg || e?.message || "Invalid link";
          showToast("error", msg);
          setIsSignUp(false);
          setIsCreatePassword(false);
          setLeadToken("");
          if (e.data.code === 404) {
            navigate("/login", { replace: true });
          }
          else {
            setInvalidToken(true);
          }
        }
      })();
    }
    if (createPassword === "true") {
      setIsCreatePassword(true);
    }
    if (resetPassword === "true") {
      setIsResetPassword(true);
    }
  }, [location.search]);

  const validatePhone = (v) => {
    // PhoneInput returns number with country code, minimum 10 digits after country code
    const digits = (v || "").replace(/\D/g, "");
    return digits.length >= 10 && digits.length <= 15;
  };
  const validateStrongPassword = (p) => /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(p || "");


  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Reset password flow
      if (isResetPassword) {
        if (!password) throw new Error("Please enter a new password");
        if (!validateStrongPassword(password)) {
          throw new Error("Password must be at least 8 characters and include 1 uppercase, 1 number, and 1 special character");
        }
        if (password !== confirmPassword) throw new Error("Passwords do not match");

        const token = new URLSearchParams(location.search).get('token');
        if (!token) throw new Error("Invalid or missing reset token");

        // Call reset password API
        await resetPassword({
          token,
          newPassword: password
        }).unwrap();

        showToast("success", "Password has been reset successfully. You can now sign in with your new password.");
        navigate("/login");
        setIsResetPassword(false);
        setPassword("");
        return;
      }

      // Forgot password flow
      if (isForgot) {
        if (!email) throw new Error("Enter your email");
        await sendForgotPasswordMail(email).unwrap();
        showToast("success", "Password reset link sent to your email");
        setIsForgot(false);
        return;
      }

      // Create password flow (from lead token)
      if (isCreatePassword) {
        if (!leadToken) throw new Error("Invalid or missing token");
        if (!password) throw new Error("Enter a password");
        if (!validateStrongPassword(password)) {
          throw new Error("Password must be at least 8 characters and include 1 uppercase, 1 number, and 1 special character");
        }
        if (password !== confirmPassword) throw new Error("Passwords do not match");
        await createTrialUser({
          token: leadToken,
          password,
          fullname: fullName,
          company: companyName,
          phone,
          email,
        }).unwrap();
        showToast("success", "Password set successfully. Welcome to Edjobster");
        navigate("/");
        return;
      }

      if (isSignUp) {
        if (!validatePhone(phone)) {
          setPhoneTouched(true);
          throw new Error("Enter a valid phone number");
        }
        // Create trial user via lead flow
        const payload = {
          fullname: fullName,
          company: companyName,
          designation,
          phone,
          email,
          platform: "App",
          source: "Sign up"
        };
        await leadCapture(payload).unwrap();
        showToast("success", "We have sent you an email to activate your account");
        setSignUpConfirmation(true);
      } else {
        const payload = { username: email, password, site: "is_app_site" };
        const data = await AddLogin(payload).unwrap();
        localStorage.setItem("globalUser", JSON.stringify(data));
        // alert("Signed in successfully!");
        navigate("/");
      }
    } catch (err) {
      let msg;
      const status = err?.status ?? err?.originalStatus;
      if (status === 403 && !isSignUp && !isCreatePassword) {
        // Only for normal sign-in show the generic 403 message
        // msg = "Email or password is incorrect";
        msg = err?.data?.msg || err?.error || err?.message || "Something went wrong";
      } else {
        // For create account / create password, surface API message directly if available
        msg = err?.data?.msg || err?.error || err?.message || "Something went wrong";
      }
      showToast("error", msg);
    } finally {
      setLoading(false);
    }
  };

  const handleCouponRedeem = () => {
    if (!couponCode) return alert("Enter a coupon code");
    // localStorage.setItem("trial_coupon", couponCode);
    alert("Free trial activated! Welcome to Edjobster");
    setCouponDialogOpen(false);
    setCouponCode("");
  };

  let buttonLabel;
  if (isForgot) {
    buttonLabel = "Send reset link";
  } else if (isCreatePassword) {
    buttonLabel = "Create Password";
  } else if (isSignUp) {
    buttonLabel = "Create Account";
  } else if (isResetPassword) {
    buttonLabel = "Reset Password";
  }
  else {
    buttonLabel = "Sign In";
  }
  let loadingLabel;
  if (isForgot) {
    loadingLabel = "Sending...";
  } else if (isCreatePassword) {
    loadingLabel = "Creating...";
  } else if (isSignUp) {
    loadingLabel = "Creating...";
  } else if (isResetPassword) {
    loadingLabel = "Resetting...";
  } else {
    loadingLabel = "Signing in...";
  }

  let cardTitle;
  if (isForgot) {
    cardTitle = "Reset your password";
  } else if (isCreatePassword) {
    cardTitle = "Create Password";
  } else if (isSignUp) {
    cardTitle = "Create Account";
  } else if (isResetPassword) {
    cardTitle = "Reset Password";
  } else {
    cardTitle = "Sign In";
  }

  let cardSubheader;
  if (isForgot) {
    cardSubheader = "Enter your email and we'll send you a reset link";
  } else if (isCreatePassword) {
    cardSubheader = "Set your password to activate your account";
  } else if (isSignUp) {
    cardSubheader = "Start your free trial today";
  } else if (isResetPassword) {
    cardSubheader = "Reset your password";
  } else {
    cardSubheader = "Access your ATS dashboard";
  }

  if (magicLinkSent) {
    return (
      <Box display="flex" alignItems="center" justifyContent="center" minHeight="100vh">
        <Card sx={{ maxWidth: 400, p: 3 }}>
          <CardHeader
            title="Check Your Email"
            subheader={`We've sent a magic link to ${email}`}
            avatar={<Mail color="primary" />}
          />
          <CardContent>
            <Button variant="outlined" fullWidth onClick={() => setMagicLinkSent(false)}>
              Back to Login
            </Button>
          </CardContent>
        </Card>
      </Box>
    );
  }

  if (invalidToken) {
    return <InvalideTosken />;
  }

  if (autoLoginLoading) {
    return (
      <Box
        display="flex"
        alignItems="center"
        justifyContent="center"
        minHeight="100vh"
        bgcolor="#5c6ac1"
      >
        <CircularProgress size={60} sx={{ color: "white" }} />
      </Box>
    );
  }

  return (
    <Grid container minHeight="100vh">
      {/* LEFT SIDE */}
      <Grid
        item
        xs={false}
        md={6}
        sx={{
          background: "linear-gradient(to bottom right, #f9fafb, #e0e7ff)",
          p: 8,
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 2
        }}
      >
        <Box sx={{ width: "51%", gap: 2, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          {/* <Logo/> */}
          {/* <img src={edjobster09} alt="" width="40%" height="auto" alignSelf="flex-start" /> */}
          <img src={edjobster09} alt="" width="40%" height="auto" />

          <Typography variant="h4" fontWeight="bold" gutterBottom sx={{ mt: 1 }}>
            Welcome to Edjobster
          </Typography>

          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
            <Feature icon={<AutoAwesomeOutlinedIcon />} title="Smart Hiring Automation" desc="AI-powered candidate screening and smart matching" />
            <Feature icon={<TrendingUpOutlined />} title="Pipeline Analytics" desc="Real-time insights into your recruitment funnel" />
            <Feature icon={<ShieldOutlined />} title="Enterprise Security" desc="GDPR compliant, SOC-2 ready infrastructure" />
          </Box>

          <Box sx={{ alignSelf: 'flex-start' }}>
            <Chip
              size="small"
              icon={<PeopleAltOutlinedIcon sx={{ fontSize: 16, color: "white !important" }} />}
              label="Trusted by 200+ Recruiters"
              sx={{
                borderRadius: 2,
                bgcolor: "#5c6ac1",
                color: "white",
                p: 1,
                border: "none",
                "& .MuiChip-icon": {
                  color: "white !important",
                  ml: "4px",
                },
                "& .MuiChip-label": {
                  px: 0.5,
                  fontSize: "0.8rem",
                },
              }}
            />
          </Box>

          <Box sx={{ alignSelf: 'flex-start' }}>
            <Typography variant="caption" fontSize={14}>
              Security & Compliance
            </Typography>
            <Box display="flex" gap={2} mt={2}>
              <img src={soc2Logo} alt="SOC-2" height="50" />
              <img src={gdprLogo} alt="GDPR" height="50" />
              <img src={iso27001Logo} alt="ISO27001" height="50" />
            </Box>
          </Box>
        </Box>
      </Grid>

      {/* RIGHT SIDE */}
      <Grid
        item
        xs={12}
        md={6}
        sx={{
          backgroundColor: "#5c6ac1",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: 4,
        }}
      >
        {signUpConfirmation ? (
          <Card sx={{ width: "100%", maxWidth: 420, p: 3, bgcolor: "white" }}>
            <CardHeader title="Create Account" subheader="Start your free trial today" />
            <CardContent>
              <Box display="flex" flexDirection="column" alignItems="center" gap={2} sx={{ textAlign: 'center', mt: 1 }}>
                <Box sx={{ width: 64, height: 64, borderRadius: '50%', bgcolor: '#eef2ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Mail color="primary" />
                </Box>
                <Typography variant="body1" color="text.secondary">
                  Thank you for sharing your details. We have sent you an email with a link to activate your account.
                </Typography>
                <Button
                  variant="contained"
                  fullWidth
                  onClick={() => {
                    setSignUpConfirmation(false);
                    setIsSignUp(false);
                  }}
                  sx={{ mt: 1, bgcolor: '#5c6ac1', '&:hover': { bgcolor: '#4957a3' } }}
                >
                  Back to Sign in
                </Button>

                <Divider sx={{ my: 2, width: '100%' }} />

                <Box width="100%" display="flex" flexDirection="column" alignItems="center" gap={1}>
                  <Box display="flex" gap={2}>
                    <Typography variant="caption" color="text.secondary">Privacy</Typography>
                    <Typography variant="caption" color="text.secondary">Security</Typography>
                    <Typography variant="caption" color="text.secondary">Terms of Use</Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary">© 2025 Edjobster</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        ) : (
          <Card sx={{ width: "100%", maxWidth: 400, p: 3, bgcolor: "white" }}>
            <CardHeader
              title={cardTitle}
              subheader={cardSubheader}
            />

            <CardContent>
              <form onSubmit={handleAuth}>
                {!isResetPassword && (
                  <TextField
                    fullWidth
                    label="Email Address"
                    type="email"
                    margin="normal"
                    value={email}
                    inputRef={emailInputRef}
                    disabled={isCreatePassword}
                    onChange={(e) => setEmail(e.target.value)}
                    onInput={(e) => { e.target.value = e.target.value.toLowerCase(); }}
                    required
                  />
                )}
                {/* <TextField
                  fullWidth
                  label="Email Address"
                  type="email"
                  margin="normal"
                  value={email}
                  disabled={isCreatePassword}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                /> */}

                {isSignUp && (
                  <>
                    <TextField
                      fullWidth
                      label="Full Name"
                      margin="normal"
                      value={fullName}
                      disabled={isCreatePassword}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                    <TextField
                      fullWidth
                      label="Company Name"
                      margin="normal"
                      value={companyName}
                      disabled={isCreatePassword}
                      onChange={(e) => setCompanyName(e.target.value)}
                      required
                    />
                    <TextField
                      fullWidth
                      label="Designation"
                      margin="normal"
                      value={designation}
                      disabled={isCreatePassword}
                      onChange={(e) => setDesignation(e.target.value)}
                      required
                    />
                  </>
                )}
                <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                  {!isSignUp && !isForgot && !isResetPassword && (
                    <Button
                      type="button"
                      variant="outlined"
                      sx={{ color: "text.primary", cursor: "pointer", fontSize: "12px", hover: "underline", border: "none", alignSelf: "flex-end" }}
                      onClick={() => setIsForgot(true)}
                    >
                      Forgot password?
                    </Button>
                  )}
                </Box>
                {(isCreatePassword || isResetPassword) && (
                  <>
                    <Box sx={{ position: 'relative', width: '100%', mt: 2, mb: 1 }}>
                      <TextField
                        fullWidth
                        label="Password"
                        type={showPassword ? "text" : "password"}
                        variant="outlined"
                        value={password}
                        inputRef={emailInputRef}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        error={password.length > 0 && !validateStrongPassword(password)}
                        helperText={
                          password.length > 0 && !validateStrongPassword(password)
                            ? "Minimum 8 characters, must include at least 1 uppercase letter, 1 number, and 1 special character"
                            : " "
                        }
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            '& fieldset': {
                              borderColor: 'divider',
                            },
                            '&:hover fieldset': {
                              borderColor: 'primary.main',
                            },
                            '&.Mui-focused fieldset': {
                              borderColor: 'primary.main',
                            },
                          },
                          '& .MuiInputLabel-root': {
                            color: 'text.secondary',
                            '&.Mui-focused': {
                              color: 'primary.main',
                            },
                          },
                        }}
                        InputProps={{
                          endAdornment: (
                            <IconButton
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowPassword(!showPassword);
                              }}
                              edge="end"
                              sx={{
                                color: 'text.secondary',
                                '&:hover': {
                                  backgroundColor: 'transparent',
                                },
                              }}
                            >
                              {showPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          ),
                        }}
                      />
                    </Box>
                    <TextField
                      fullWidth
                      label="Confirm Password"
                      type={showConfirmPassword ? "text" : "password"}
                      margin="normal"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      error={confirmPassword.length > 0 && confirmPassword !== password}
                      helperText={
                        confirmPassword.length > 0 && confirmPassword !== password
                          ? "Passwords do not match"
                          : " "
                      }
                      InputProps={{
                        endAdornment: (
                          <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                            {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        ),
                      }}
                    />
                  </>
                )}
                {isSignUp && !isCreatePassword && (
                  <PhoneInput
                    country={'in'}
                    variant="outlined"
                    onChange={(value) => setPhone(value)}
                    inputStyle={{
                      //   width: '100%',
                      height: '42px',
                      //   fontSize: '16px',
                      //   // borderTop: 'none',
                      //   // borderLeft: 'none',
                      //   // borderRight: 'none',
                      //   // borderBottom: phoneTouched && !validatePhone(phone) ? '1px solid #d32f2f' : '1px solid rgba(0, 0, 0, 0.42)',
                      //   borderRadius: '0',
                      //   backgroundColor: 'transparent',
                    }}
                    buttonStyle={{
                      border: 'none',
                      backgroundColor: 'transparent',
                      padding: '0',
                      borderRadius: '0'
                    }}
                    dropdownStyle={{
                      width: '300px'
                    }}
                    containerStyle={{
                      marginTop: '16px'
                    }}
                    searchPlaceholder="Search country..."
                    placeholder=''
                    specialLabel=""
                    inputProps={{
                      required: true,
                    }}
                    value={phone}
                  />
                )}

                {!isSignUp && !isForgot && !isCreatePassword && !isResetPassword && (
                  <TextField
                    fullWidth
                    label="Password"
                    type={showPassword ? "text" : "password"}
                    margin="normal"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    InputProps={{
                      endAdornment: (
                        <IconButton onClick={() => setShowPassword(!showPassword)}>
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      ),
                    }}
                  />
                )}

                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  fullWidth
                  disabled={loading}
                  sx={{
                    mt: 2,
                    bgcolor: '#5c6ac1',
                    '&:hover': { bgcolor: '#4957a3' }
                  }}
                >
                  {loading ? (
                    <Box display="flex" alignItems="center" justifyContent="center" gap={1}>
                      <CircularProgress size={22} color="inherit" />
                      <span>{loadingLabel}</span>
                    </Box>
                  ) : (
                    buttonLabel
                  )}
                </Button>
              </form>

              {/* {!isSignUp && !isForgot && !isCreatePassword && (
                <Button
                  fullWidth
                  // variant="outlined"
                  sx={{ mt: 2, bgcolor: '#ffc105', color: 'black' }}
                  onClick={handleMagicLink}
                  disabled={loading}
                >
                  <AutoAwesome sx={{ mr: 1 }} />
                  Continue with Magic Link
                </Button>
              )} */}

              {/* {!isSignUp && !isForgot && !isCreatePassword && (
                <>
                  <Divider sx={{ my: 3 }}>or sign in with</Divider>
                  <Grid container spacing={2}>
                    <Grid item xs={4}>
                      <Button
                        fullWidth
                        variant="outlined"
                        bgcolor="#ebecf9"
                        onClick={() => handleSSOLogin("google")}
                        disabled={loading}
                      >
                        <Google />
                      </Button>
                    </Grid>
                    <Grid item xs={4}>
                      <Button
                        fullWidth
                        variant="outlined"
                        onClick={() => handleSSOLogin("linkedin_oidc")}
                        disabled={loading}
                      >
                        <LinkedIn />
                      </Button>
                    </Grid>
                    <Grid item xs={4}>
                      <Button
                        fullWidth
                        variant="outlined"
                        onClick={() => handleSSOLogin("azure")}
                        disabled={loading}
                      >
                        <Lock />
                      </Button>
                    </Grid>
                  </Grid>
                </>
              )} */}

              {!isCreatePassword && !isResetPassword && (
                isForgot ? (
                  <Typography align="center" variant="body2" sx={{ mt: 3 }}>
                    Remembered your password? <Button onClick={() => setIsForgot(false)}>Back to Sign In</Button>
                  </Typography>
                ) : (
                  <Typography align="center" variant="body2" sx={{ mt: 3 }}>
                    {isSignUp ? (
                      <>
                        Already have an account?{" "}
                        <Button onClick={() => setIsSignUp(false)}>Sign In</Button>
                      </>
                    ) : (
                      <>
                        New here? <Button onClick={() => setIsSignUp(true)}>Create Account</Button>
                      </>
                    )}
                  </Typography>
                )
              )}
              {/* 
              {!isForgot && !isCreatePassword && (
                <Button
                  fullWidth
                  onClick={() => setCouponDialogOpen(true)}
                  startIcon={<ConfirmationNumber />}
                  sx={{ mt: 1 }}
                >
                  Have a coupon? Redeem here
                </Button>
              )} */}
            </CardContent>
          </Card>
        )}
      </Grid>

      {/* COUPON DIALOG */}
      <Dialog open={couponDialogOpen} onClose={() => setCouponDialogOpen(false)}>
        <DialogTitle>Activate Free Trial</DialogTitle>
        <DialogContent>
          <TextField
            label="Coupon Code"
            fullWidth
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCouponDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCouponRedeem}>
            Redeem
          </Button>
        </DialogActions>
      </Dialog>

    </Grid >
  );
}

function Feature({ icon, title, desc }) {
  return (
    <Box display="flex" alignItems="flex-start" gap={2} mb={2}>
      <Box
        sx={{
          bgcolor: "#5c6ac11a",
          color: "#5c6ac1",
          p: 1.5,
          borderRadius: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography variant="subtitle1" fontWeight="bold">
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {desc}
        </Typography>
      </Box>
    </Box>
  );
}
