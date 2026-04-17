import React, { useEffect, useState } from "react";
import moment from "moment";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  CircularProgress,
  Grid,
  Chip,
  Backdrop,
  Tabs,
  Tab,
  Stack,
  ToggleButtonGroup,
  ToggleButton,
  Paper,
  IconButton,
  Slider,
  Divider,
  TextField,
  MenuItem,
  InputAdornment,
  Pagination,
  TableContainer
} from "@mui/material";
import { Add, ArrowDownward, AutoAwesome, BarChart, Bolt, CalendarMonth, Cancel, CheckCircle, Description, Download, Remove, ReportProblem, Search, TrendingUp } from "@mui/icons-material";
import CheckIcon from "@mui/icons-material/Check";
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import MUIDataTable from "mui-datatables";
import { useNavigate, useLocation } from "react-router-dom";
import { useBillingHistoryQuery, useCreateOrderMutation, useCreditHistoryQuery, useCustomAddonPaymentMutation, useCustomAddonPaymentSuccessMutation, useGetAddonPlansQuery, useGetBillingPlanQuery, useGetCurrentSubscriptionQuery, usePaymentSuccessMutation } from "../../../redux/services/settings/BillingService";
import { showToast } from "../../../utils/toast";
import PaymentSuccessDialog from "./PaymentSuccessDialog";
import FeaturesDialog from "./FeaturesDialog";
// import { useGetBillingPlanQuery } from "@/api/billingApi"; // <-- your API hook

export default function BillingPlansPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const globalUser = JSON.parse(localStorage.getItem("globalUser"))
  const isTrial = globalUser.account.is_trial
  const [updating, setUpdating] = React.useState(false)
  const [open, setOpen] = React.useState(false)

  const [value, setValue] = useState(0);

  // Handle tab change from URL query params
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tabParam = params.get('tab');
    if (tabParam) {
      const tabIndex = parseInt(tabParam, 10);
      if (!Number.isNaN(tabIndex) && tabIndex >= 0 && tabIndex <= 4) { // Assuming 5 tabs (0-4)
        setValue(tabIndex);
      }
    }
  }, [location.search]);

  const [plans, setPlans] = useState([]);
  const [billing, setBilling] = useState("Monthly");
  const [customCredits, setCustomCredits] = useState(100);
  const [openFeatures, setOpenFeatures] = useState(false)
  const [viewPlan, setViewPlan] = useState(null)
  const [invoicePage, setInvoicePage] = useState(1);
  const invoicesPerPage = 5;
  const GST_PERCENT = 18;

  // Filter states for AI Credits Usage tab
  const [filterFeature, setFilterFeature] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Pagination state for AI Credits Usage tab
  const [usagePage, setUsagePage] = useState(1);
  const usagesPerPage = 10;
  const [aiCreditPrice, setAiCreditPrice] = useState(null);


  const { data, error, isLoading, refetch: refetchBillingPlans } = useGetBillingPlanQuery();
  const [createOrder] = useCreateOrderMutation();
  const [paymentSuccess] = usePaymentSuccessMutation();
  const [customAddonPayment] = useCustomAddonPaymentMutation();
  const [customAddonPaymentSuccess] = useCustomAddonPaymentSuccessMutation();
  const { data: subscriptionData, error: subscriptionError, isLoading: subscriptionLoading, refetch: refetchSubscription } = useGetCurrentSubscriptionQuery();
  const { data: addonPlans, refetch: refetchAddonPlans } = useGetAddonPlansQuery()
  const { data: creditHistory, refetch: refetchCreditHistory } = useCreditHistoryQuery()
  const { data: billingHistory, refetch: refetchBillingHistory } = useBillingHistoryQuery()
  // localStorage.setItem()

  useEffect(() => {
    refetchSubscription()
    setPlans(data?.data)
  }, [refetchSubscription, data?.data])

  useEffect(() => {
    refetchAddonPlans()
    refetchCreditHistory()
    refetchBillingHistory()
  }, [refetchAddonPlans, refetchCreditHistory, refetchBillingHistory])

  useEffect(() => {
    if (!addonPlans || addonPlans.length === 0) return;
    console.log(addonPlans, "addonPlans");

    const aiPlan = addonPlans.find(plan => plan.feature_code === "AI_CREDITS");
    console.log(aiPlan, "aiPlan");

    if (aiPlan) {
      setAiCreditPrice(aiPlan.feature_price);
    }

  }, [addonPlans]);

  const userUpdate = (latest = subscriptionData) => {
    globalUser.account.is_trial = latest?.user?.is_trial;
    if (latest) {
      localStorage.setItem("globalUser", JSON.stringify(globalUser));
      window.dispatchEvent(new Event('globalUser:updated'));
    }
  }


  if (isLoading)
    return (
      <Box sx={{ p: 5, display: "flex", justifyContent: "center" }}>
        <CircularProgress />
      </Box>
    );

  if (error)
    return (
      <Typography color="error" sx={{ p: 3 }}>
        Failed to load plans.
      </Typography>
    );
  const handlePayment = async (planId, billingCycle, paymentType) => {
    try {
      const response = await createOrder({ planId, billingCycle, paymentType }).unwrap();
      const options = {
        key: response.razorpay_key_id,
        amount: response.payment.amount * 100,
        currency: 'INR',
        name: 'Edjobster',
        description: '',
        order_id: response.payment.razorpay_order_id,
        handler: async (response) => {
          try {
            await paymentSuccess({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              plan_id: planId,
              billingCycle
            }).unwrap();
            showToast('Payment successful');
            setUpdating(true);
            setOpen(true)
            refetchCreditHistory()
            // await new Promise((r) => setTimeout(r, 20000));
            await refetchBillingPlans();
            const refreshed = await refetchSubscription();
            userUpdate(refreshed?.data);
            setUpdating(false);
          } catch (error) {
            alert('Payment verification failed');
            setUpdating(false);
          }
        },
        theme: {
          color: '#F37254',
        },
      };
      if (window.Razorpay) {
        const rzp1 = new window.Razorpay(options);
        rzp1.open();
      } else {
        console.error('Razorpay SDK not loaded');
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };
  const handleCustomPayment = async (customCredits, FeatureCode) => {
    console.log(customCredits, FeatureCode, "customCredits, feature_code");
    try {
      const response = await customAddonPayment({ FeatureCode, credits: customCredits }).unwrap();
      const options = {
        key: response.razorpay_key_id,
        amount: response.payment.amount * 100,
        currency: 'INR',
        name: 'Edjobster',
        description: 'Test Transaction',
        order_id: response.payment.razorpay_order_id,
        handler: async (response) => {
          try {
            await customAddonPaymentSuccess({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              feature_code: FeatureCode,
              credits: customCredits,
            }).unwrap();
            showToast('Payment successful');
            setUpdating(true);
            setOpen(true)
            refetchCreditHistory()
            // await new Promise((r) => setTimeout(r, 20000));
            await refetchBillingPlans();
            const refreshed = await refetchSubscription();
            userUpdate(refreshed?.data);
            setUpdating(false);
          } catch (error) {
            alert('Payment verification failed');
            setUpdating(false);
          }
        },
        theme: {
          color: '#F37254',
        },
      };
      if (window.Razorpay) {
        const rzp1 = new window.Razorpay(options);
        rzp1.open();
      } else {
        console.error('Razorpay SDK not loaded');
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  // const plans = data?.data || [];


  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  const handleBillingChange = (event, newValue) => {
    if (newValue !== null) {
      setBilling(newValue);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-IN").format(price);
  };

  const basePricePerCredit = aiCreditPrice;

  console.log(basePricePerCredit, "basePricePerCredit");

  const subtotal = customCredits * basePricePerCredit;
  const gstAmount = (subtotal * GST_PERCENT) / 100;
  const total = subtotal + gstAmount;

  const historyList = creditHistory?.data?.results || creditHistory?.data || creditHistory || [];
  const usageData = Array.isArray(historyList) ? historyList.map((item) => ({
    date: moment(item.created_at).format("MMM DD, YYYY · hh:mm A"),
    feature: item.usage_name || "-",
    // description: item.usage_name || "-",
    credits: item.credit || 0,
    status: "Success",
  })) : [];

  const billingList = billingHistory?.data?.results || billingHistory?.data || billingHistory || [];

  // Get unique options for filters
  const featureOptions = ["all", ...new Set(usageData.map((item) => item.feature))];
  const statusOptions = ["all", ...new Set(usageData.map((item) => item.status))];

  // Filter the usage data based on states
  const filteredUsageData = usageData.filter((item) => {
    const matchesFeature = filterFeature === "all" || item.feature === filterFeature;
    const matchesStatus = filterStatus === "all" || item.status === filterStatus;
    const matchesSearch =
      searchQuery === "" ||
      item.feature?.toLowerCase()?.includes(searchQuery.toLowerCase()) ||
      item.status?.toLowerCase()?.includes(searchQuery.toLowerCase());
    // item.description?.toLowerCase()?.includes(searchQuery.toLowerCase());  // Uncomment if description field is added

    return matchesFeature && matchesStatus && matchesSearch;
  });

  // Pagination Logic for Usages
  const usageTotalPages = Math.ceil(filteredUsageData.length / usagesPerPage);
  const currentUsageData = filteredUsageData.slice(
    (usagePage - 1) * usagesPerPage,
    usagePage * usagesPerPage
  );

  const invoices = Array.isArray(billingList) ? billingList.map((item) => {
    let planString = 'Plan';
    if (item.plan_name) planString = `${item.plan_name}`;
    else if (item.transaction_type === 'addon' || item.transaction_type === 'custom_addon') planString = 'AI Credits Add-on';
    if (item.billing_cycle) {
      planString += ` – ${item.billing_cycle}`;
    }
    return {
      id: `INV-${new Date(item.created_at).getFullYear()}-${String(item.id).padStart(3, "0")}`,
      date: moment(item.created_at).format("MMM D, YYYY"),
      plan: planString,
      amount: `₹${formatPrice(item.price)}`,
      status: "Paid",
    };
  }) : [];

  const ActionCard = ({
    icon,
    title,
    description,
    buttonText,
    buttonColor = "primary",
    borderColor = "#e0e0e0",
  }) => {
    return (
      <Paper
        sx={{
          p: 3,
          borderRadius: 3,
          border: `1px solid ${borderColor}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Stack direction="row" spacing={2} alignItems="center">
          {icon}
          <Box>
            <Typography fontWeight={600}>
              {title}
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
            >
              {description}
            </Typography>
          </Box>
        </Stack>

        <Button
          variant="contained"
          color={buttonColor}
          sx={{
            textTransform: "none",
            borderRadius: 2,
            px: 3,
          }}
        >
          {buttonText}
        </Button>
      </Paper>
    );
  };

  const columns = [
    {
      name: 'date',
      label: 'Date & Time',
      options: { filter: true, sort: true }
    },
    {
      name: 'feature',
      label: 'Feature',
      options: {
        filter: true,
        sort: true,
        customBodyRender: (value) => (
          <Chip
            label={value}
            size="small"
            sx={{
              background: "#e3f2fd",
              fontWeight: 500,
            }}
          />
        )
      }
    },
    {
      name: 'credits',
      label: 'Credits',
      options: {
        filter: true,
        sort: true,
        customBodyRender: (value) => (
          <Chip
            icon={<Bolt />}
            label={value}
            size="small"
            sx={{
              background: "#fff3cd",
              fontWeight: 600,
            }}
          />
        )
      }
    },
    {
      name: 'status',
      label: 'Status',
      options: {
        filter: true,
        sort: true,
        customBodyRender: (value) => (
          <Chip
            label={value}
            size="small"
            color={value === "Success" ? "success" : "warning"}
          />
        )
      }
    }
  ];

  const invoiceColumns = [
    {
      name: 'id',
      label: 'Invoice #',
      options: { filter: true, sort: true }
    },
    {
      name: 'date',
      label: 'Date',
      options: { filter: true, sort: true }
    },
    {
      name: 'plan',
      label: 'Plan',
      options: { filter: true, sort: true }
    },
    {
      name: 'amount',
      label: 'Amount',
      options: {
        filter: true,
        sort: true,
        customBodyRender: (value) => (
          <Typography fontWeight={500}>{value}</Typography>
        )
      }
    },
    {
      name: 'status',
      label: 'Status',
      options: {
        filter: true,
        sort: true,
        customBodyRender: (value) => (
          <Chip
            label={value}
            size="small"
            sx={{
              backgroundColor: value === "Paid" ? "#d1fae5" : "#fef3c7",
              color: value === "Paid" ? "#065f46" : "#92400e",
              fontWeight: 500,
            }}
          />
        )
      }
    },
    {
      name: 'action',
      label: 'Download',
      options: {
        filter: false,
        sort: false,
        customBodyRender: () => (
          <IconButton>
            <Download />
          </IconButton>
        )
      }
    }
  ];

  const options = {
    selectableRows: 'none',
    responsive: 'standard',
    elevation: 0,
    print: false,
    download: false,
    search: true,
    viewColumns: true,
    filter: true,
    setTablePaperProps: () => ({
      sx: { minHeight: "60vh" }
    }),
  };


  return (
    <>
      <style>
        {`
        .tss-1ork7hi-MUIDataTablePagination-tableCellContainer {
          padding: 0px !important;
        }
        `}
      </style>
      <Box sx={{ background: "#ebecf900", paddingTop: `${isTrial ? "33px" : "0px"}` }}>
        <Typography
          variant="h5"
          sx={{ fontWeight: 700, mb: 3, display: 'flex', alignItems: "center", cursor: "pointer" }}
          onClick={() => navigate(-1)}
        >
          <ArrowBackIosIcon
            sx={{
              width: "22px",
              margin: "0px",
              cursor: "pointer"
            }}
          />
          Billing
        </Typography>
        {/* Title Section */}
        <Typography variant="h5" fontWeight={700} gutterBottom>
          Upgrade Your Plan
        </Typography>
        <Typography color="text.secondary" mb={4}>
          Choose the perfect plan for your needs
        </Typography>

        {subscriptionData?.data && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: "#f4f6fb",
              border: "1px solid #e0e4f5",
              borderRadius: "12px",
              p: 2,
              mb: 4,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  backgroundColor: "#e8ebfb",
                  color: "#4f46e5",
                }}
              >
                <AutoAwesome />
              </Box>
              <Box>
                <Typography variant="body1" fontWeight={600} color="text.primary">
                  Current Plan:{" "}
                  <span style={{ color: "#4f46e5" }}>
                    {subscriptionData?.data?.plan?.name} – {subscriptionData?.data?.billing_cycle?.name}
                  </span>
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Next billing date:{" "}
                  {moment(subscriptionData?.data?.end_date).format("MMM D, YYYY")} - ₹
                  {Number(subscriptionData?.data?.price).toLocaleString()}/
                  {(() => {
                    const cycleName = subscriptionData?.data?.billing_cycle?.name;
                    if (cycleName === "Monthly") return "month";
                    if (cycleName === "Annually") return "year";
                    return "billing cycle";
                  })()}
                </Typography>
              </Box>
            </Box>
            <Chip
              label={subscriptionData?.data?.is_active ? "Active" : "Inactive"}
              size="small"
              sx={{
                backgroundColor: subscriptionData?.data?.is_active ? "#eafbee" : "#fce8e6",
                color: subscriptionData?.data?.is_active ? "#2e7d32" : "#d93025",
                fontWeight: 600,
                px: 1,
              }}
            />
          </Box>
        )}

        {/* Grid Layout */}
        {/* <Grid container spacing={3}> */}
        {/* FREE TRIAL CARD (Static) */}
        {/* <Grid item xs={12} md={4}>
          <Card
            sx={{
              borderRadius: 3,
              p: 2,
              background: "white",
              boxShadow: "0px 2px 8px rgba(0,0,0,0.1)"
            }}
          >
            <CardContent>
              <Typography variant="h6" fontWeight={700}>
                Current Trial Plan
              </Typography>

              <Typography
                variant="h4"
                fontWeight={700}
                mt={1}
                color="primary"
              >
                Free
              </Typography>
              <Typography>for 14 days</Typography>

              <Typography fontWeight={600} mt={3}>
                Trial Limitations:
              </Typography>

              <ul style={{ marginTop: 8, color: "#555" }}>
                <li>Limited job postings</li>
                <li>Basic candidate matching</li>
                <li>Limited AI credits included</li>
                <li>Standard support only</li>
              </ul>
            </CardContent>
          </Card>
        </Grid> */}

        {/* DYNAMIC BILLING PLANS */}
        {/* <Grid item xs={12} md={8}> */}
        <Box
          sx={{
            backgroundColor: "#f5f6fa",
            padding: { xs: "8px 10px", sm: "12px 20px" },
            borderRadius: "8px",
            width: "100%",
          }}
        >
          <Tabs
            value={value}
            onChange={handleChange}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            textColor="primary"
            indicatorColor="primary"
            sx={{
              "& .MuiTab-root": {
                textTransform: "none",
                fontWeight: 500,
                minHeight: "40px",
                whiteSpace: "nowrap",
              },
            }}
          >
            <Tab label="Subscription Plans" />

            <Tab
              icon={<Bolt sx={{ fontSize: 18 }} />}
              iconPosition="start"
              label="AI Credits"
            />

            <Tab
              icon={<BarChart sx={{ fontSize: 18 }} />}
              iconPosition="start"
              label="AI Credits Usage"
            />

            <Tab label="Billing History" />
            <Tab label="Manage Subscription" />
          </Tabs>
        </Box>
        {/* <Grid container spacing={3} pt={2}>
        {(isTrial ? plans : plans.filter((plan) => plan.price !== 0))
          .slice()
          .sort((a, b) => (parseFloat(a.price) || 0) - (parseFloat(b.price) || 0))
          .map((plan) => {
            const features = plan.features || [];
            return (
              <Grid item key={plan.id} sx={{ display: "flex", justifyContent: "center", alignItems: "start", gap: 2 }}>
                <Card
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    width: "400px",
                    borderRadius: 3,
                    overflow: "visible",
                    p: 3,
                    position: "relative",
                    border:
                      plan.pricings.some(p => p.offer > 0)
                        ? "2px solid #4f46e5"
                        : "1px solid #ddd",
                    boxShadow:
                      plan.pricings.some(p => p.offer > 0)
                        ? "0px 4px 15px rgba(79,70,229,0.2)"
                        : "0px 2px 6px rgba(0,0,0,0.08)"
                  }}
                >
                  <Box>
                    {plan.pricings.some(p => p.offer > 0) && (
                      <Chip
                        label={`SAVE ${plan.pricings.find(p => p.offer > 0)?.offer}%`}
                        color="warning"
                        sx={{
                          position: "absolute",
                          top: -18,
                          right: 20,
                          fontWeight: 700,
                          borderRadius: "20px",
                          padding: "0 10px",
                          boxShadow: "0px 2px 6px rgba(0,0,0,0.15)",
                          zIndex: 2,
                          backgroundColor: "#FFC107"
                        }}
                      />

                    )}

                    <Typography variant="h6" fontWeight={700}>
                      {plan.name}
                    </Typography>

                    <Typography
                      variant="h4"
                      fontWeight={700}
                      mt={1}
                      color="primary"
                    >
                      ₹{plan.pricings[0]?.offer ? plan.pricings[0]?.price : plan.pricings[0]?.original_price || plan.pricings[0]?.price || 0}
                    </Typography>
                    {plan?.pricings[0]?.offer > 0 && (
                      <Typography
                        sx={{
                          textDecoration: "line-through",
                          color: "gray",
                          fontSize: 14
                        }}
                      >
                        ₹{plan?.pricings[0]?.original_price || 0}
                      </Typography>
                    )}
                    <Typography fontSize={17} mt={0.5} color="blue">
                      Billed {plan.pricings[0]?.billing_cycle?.name} at ₹{Math.floor((plan?.pricings[0]?.price || 0))} +18% GST
                    </Typography>

                    <Box mt={2}>
                      {features.map((f, index) => (
                        <Box
                          key={index}
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            mb: 0.8,
                            flexWrap:"wrap"
                          }}
                        >
                          {f?.feature_usages?.length > 0 ? (
                            f?.feature_usages?.map((usage, idx) => (
                              <Box 
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 1,
                                  mb: 0.8,
                                  width: '100%'
                                }}
                              >
                                <CheckIcon color="success" fontSize="small" />
                                <Box>
                                  <Typography>{usage?.name}</Typography>
                                </Box>
                              </Box>
                            ))
                          ) : (
                            <>
                              <CheckIcon color="success" fontSize="small" />
                              <Box>
                                <Typography>{f?.name}</Typography>
                              </Box>
                            </>
                          )}
                        </Box>
                      ))}
                    </Box>
                  </Box>
                  Select Button
                  <Button
                    fullWidth
                    sx={{
                      mt: 2,
                      background: (plan.id === subscriptionData?.data?.plan?.id) ? '' : '#4f46e5',
                      color: 'white',
                      borderRadius: 2,
                      ':hover': { background: (plan.id === subscriptionData?.data?.plan?.id) ? '#bcbcbc' : '#4338ca' }
                    }}
                    onClick={() => handlePayment(plan.id, plan.pricings[0]?.billing_cycle?.id)}
                    disabled={plan.id === subscriptionData?.data?.plan?.id}
                  >
                    {plan.id === subscriptionData?.data?.plan?.id ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CheckCircle sx={{ fontSize: 16, color: "#54d62c" }} />
                        <span style={{ color: "#54d62c" }}>Current Plan</span>
                      </Box>
                    ) : `Select ${plan.name}`}
                  </Button>
                </Card>
              </Grid>
            );
          })}
      </Grid> */}

        {value === 0 && (
          <Box sx={{ p: 4, background: "#f5f6fa", minHeight: "100vh" }}>
            {/* Billing Toggle */}
            <Stack direction="row" justifyContent="start" mb={4}>
              <ToggleButtonGroup
                value={billing}
                exclusive
                onChange={handleBillingChange}
              // sx={{
              //   background: "#e0e3f7",
              //   borderRadius: "12px",
              // }}
              >
                <ToggleButton value="Monthly" sx={{
                  background: "transparent",
                  borderRadius: "5px",
                  px: 1.5,
                  py: 0.5,
                  ":hover": {
                    background: "#FFC107",
                  }
                }}>Monthly</ToggleButton>
                <ToggleButton value="Half-Yearly" sx={{
                  background: "transparent",
                  borderRadius: "5px",
                  px: 1.5,
                  py: 0.5,
                  ":hover": {
                    background: "#FFC107",
                  }
                }}>Half Yearly</ToggleButton>
                <ToggleButton value="Annually" sx={{
                  background: "transparent",
                  borderRadius: "5px",
                  px: 1.5,
                  py: 0.5,
                  ":hover": {
                    background: "#FFC107",
                  }
                }}>Annually</ToggleButton>

              </ToggleButtonGroup>
              {/* <Button
              variant="outlined"
              sx={{
                background: "transparent",
                borderRadius: "5px",
                px: 1.5,
                py: 0.5,
                ":hover": {
                  background: "#FFC107",
                }
              }}
            >
              Monthly
            </Button>
            <Button
              variant="outlined"
              sx={{
                background: "transparent",
                borderRadius: "5px",
                px: 1.5,
                py: 0.5,
                ":hover": {
                  background: "#FFC107",
                }
              }}
            >
              Half Yearly
            </Button>
            <Button
              variant="outlined"
              sx={{
                background: "transparent",
                borderRadius: "5px",
                px: 1.5,
                py: 0.5,
                ":hover": {
                  background: "#FFC107",
                }
              }}
            >
              Annually
            </Button>  */}
            </Stack>

            {/* Plans */}
            <Grid container spacing={3}>
              {plans?.map((plan) => {

                const pricing = plan.pricings.find(
                  (p) => ['14 Days', billing].includes(p.billing_cycle.name)
                );

                if (!pricing) return null;

                const isFree = parseFloat(pricing.price) === 0;

                return (
                  <Grid item xs={12} sm={6} md={3} key={plan.id}>
                    <Card
                      sx={{
                        borderRadius: 3,
                        position: "relative",
                        overflow: "visible",
                        border:
                          (plan.id === subscriptionData?.data?.plan?.id && pricing.billing_cycle.id === subscriptionData?.data?.billing_cycle?.id)
                            ? "2px solid #22c55e"
                            : "1px solid #ddd",
                        boxShadow:
                          (plan.id === subscriptionData?.data?.plan?.id && pricing.billing_cycle.id === subscriptionData?.data?.billing_cycle?.id)
                            ? "0 0 15px rgba(34,197,94,0.3)"
                            : 2,
                      }}
                    >
                      {/* Offer Badge */}
                      {pricing.offer && (
                        <Chip
                          label={`${pricing.offer}% OFF`}
                          color="success"
                          size="small"
                          sx={{
                            position: "absolute",
                            top: 10,
                            right: 10,
                          }}
                        />
                      )}

                      {/* Currently Active Badge */}
                      {(plan.id === subscriptionData?.data?.plan?.id && pricing.billing_cycle.id === subscriptionData?.data?.billing_cycle?.id) && (
                        <Chip
                          label="Currently Active"
                          color="success"
                          size="small"
                          sx={{
                            position: "absolute",
                            top: 0,
                            transform: "translateY(-50%)",
                            right: 20,
                            backgroundColor: "#22c55e",
                            color: "white",
                            fontWeight: 600,
                            fontSize: "0.75rem",
                            zIndex: 1,
                            "& .MuiChip-label": {
                              px: 1,
                            },
                          }}
                        />
                      )}

                      <CardContent>
                        <Typography variant="h6" fontWeight={600}>
                          {plan.name}
                        </Typography>

                        <Typography variant="body2" color="text.secondary" mb={2}>
                          {plan.description}
                        </Typography>

                        {/* Price */}
                        <Typography variant="h4" fontWeight={700}>
                          {isFree ? "Free" : `₹${formatPrice(pricing.price)} + 18% GST`}
                        </Typography>

                        {!isFree && (
                          <Typography variant="body2" color="text.secondary">
                            per {billing === "Monthly" ? "month" : billing}
                          </Typography>
                        )}

                        {/* Original Price */}
                        {pricing.original_price &&
                          pricing.original_price !== pricing.price && (
                            <Typography
                              variant="body2"
                              sx={{ textDecoration: "line-through" }}
                              color="text.secondary"
                            >
                              ₹{formatPrice(pricing.original_price)} + 18% GST
                            </Typography>
                          )}

                        <Box mt={3}>
                          <Button
                            fullWidth
                            variant={"outlined"}
                            sx={{
                              borderRadius: 2,
                              textTransform: "none",
                              mb: 1,
                            }}
                            onClick={() => {
                              setOpenFeatures(true)
                              setViewPlan(plan)
                            }}
                          >
                            View All Features
                          </Button>

                          <Button
                            fullWidth
                            variant="contained"
                            color={
                              plan.id === subscriptionData?.data?.plan?.id ? "success" : "primary"
                            }
                            onClick={() => handlePayment(plan.id, pricing.billing_cycle.id, "plan")}
                            sx={{
                              borderRadius: 2,
                              textTransform: "none",
                            }}
                          >
                            {(() => {
                              // if (isFree) return "Start Free Trial";
                              if (plan.id === subscriptionData?.data?.plan?.id) return "Current Plan";
                              return "Upgrade";
                            })()}
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>

            <Typography
              variant="caption"
              display="block"
              textAlign="center"
              mt={4}
            >
              * All prices are in Indian Rupees (₹) and exclusive of applicable taxes.
            </Typography>
          </Box>
        )}
        {value === 1 && (
          <Box sx={{ p: 4, background: "#f4f6fb", minHeight: "100vh" }}>
            {/* Header */}
            <Typography variant="h5" fontWeight={600} mb={1}>
              Buy AI Credits Add-ons
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={4}>
              Top up your AI credits balance anytime with one-time packs.
              Credits never expire.
            </Typography>

            {/* Credit Packs */}
            <Grid container spacing={3} mb={5}>
              {addonPlans?.map((pack) => (
                <Grid item xs={12} md={4} key={pack.id}>
                  <Card
                    sx={{
                      borderRadius: 3,
                      border: "1px solid #e0e0e0",
                      boxShadow: 2,
                    }}
                  >
                    <CardContent>
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <Bolt color="warning" />
                        <Typography variant="h6" fontWeight={600}>
                          {pack.name}
                        </Typography>
                      </Stack>

                      <Typography
                        variant="h4"
                        fontWeight={700}
                        mt={2}
                      >
                        {pack.credits}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        credits
                      </Typography>

                      <Typography
                        variant="h6"
                        fontWeight={600}
                        mt={2}
                      >
                        ₹{formatPrice(pack.price)}
                      </Typography>

                      <Typography variant="body2" color="text.secondary">
                        ₹
                        {(
                          parseFloat(pack.price) / pack.credits
                        ).toFixed(2)}
                        /credit
                      </Typography>

                      <Button
                        fullWidth
                        variant="contained"
                        sx={{
                          mt: 3,
                          borderRadius: 2,
                          textTransform: "none",
                        }}
                        onClick={() => handlePayment(pack.id, pack.price, "addon")}

                      >
                        Buy Now
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* Custom Credits Section */}
            <Paper sx={{ p: 4, borderRadius: 3 }}>
              <Typography variant="h6" fontWeight={600} mb={2}>
                Buy Custom AI Credits
              </Typography>

              <Typography variant="body2" color="text.secondary" mb={3}>
                Enter any amount of credits you need. Price is calculated at ₹
                {basePricePerCredit}/credit.
              </Typography>

              <Grid container spacing={4}>
                {/* Left Side */}
                <Grid item xs={12} md={6}>
                  <Typography mb={1}>Number of Credits</Typography>

                  <Stack direction="row" alignItems="center" spacing={2}>
                    <IconButton
                      onClick={() =>
                        setCustomCredits((prev) =>
                          Math.max(1, prev - 10)
                        )
                      }
                    >
                      <Remove />
                    </IconButton>

                    <Typography
                      sx={{
                        width: 120,
                        textAlign: "center",
                        fontWeight: 600,
                      }}
                    >
                      {customCredits}
                    </Typography>

                    <IconButton
                      onClick={() =>
                        setCustomCredits((prev) =>
                          Math.min(5000, prev + 10)
                        )
                      }
                    >
                      <Add />
                    </IconButton>
                  </Stack>

                  <Slider
                    value={customCredits}
                    min={1}
                    max={5000}
                    onChange={(e, val) => setCustomCredits(val)}
                    sx={{ mt: 3 }}
                  />
                </Grid>

                {/* Order Summary */}
                <Grid item xs={12} md={6}>
                  <Paper
                    sx={{
                      p: 3,
                      borderRadius: 3,
                      background: "#f9fafc",
                    }}
                  >
                    <Typography fontWeight={600} mb={2}>
                      Order Summary
                    </Typography>

                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      mb={1}
                    >
                      <Typography>
                        {customCredits} AI Credits
                      </Typography>
                      <Typography>
                        ₹{formatPrice(subtotal.toFixed(2))}
                      </Typography>
                    </Stack>

                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      mb={2}
                    >
                      <Typography>GST (18%)</Typography>
                      <Typography>
                        ₹{formatPrice(gstAmount.toFixed(2))}
                      </Typography>
                    </Stack>

                    <Divider />

                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      mt={2}
                      mb={3}
                    >
                      <Typography fontWeight={600}>
                        Total
                      </Typography>
                      <Typography fontWeight={700}>
                        ₹{formatPrice(total.toFixed(2))}
                      </Typography>
                    </Stack>

                    <Button
                      fullWidth
                      variant="contained"
                      sx={{
                        borderRadius: 2,
                        textTransform: "none",
                      }}
                      onClick={() => handleCustomPayment(customCredits, "AI_CREDITS")}
                    >
                      Proceed to Buy
                    </Button>
                  </Paper>
                </Grid>
              </Grid>
            </Paper>
          </Box>
        )}
        {value === 2 && (
          <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, background: "#f4f6fb", minHeight: "100vh" }}>

            {/* Top Stats */}
            <Grid container spacing={3} mb={4}>
              <Grid item xs={12} md={4}>
                <Paper sx={{ p: 3, borderRadius: 3 }}>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <TrendingUp color="primary" />
                    <Box>
                      <Typography variant="h5" fontWeight={700}>
                        {creditHistory?.used_credit}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Credits Used
                      </Typography>
                    </Box>
                  </Stack>
                </Paper>
              </Grid>

              <Grid item xs={12} md={4}>
                <Paper sx={{ p: 3, borderRadius: 3 }}>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <CalendarMonth color="primary" />
                    <Box>
                      <Typography variant="h5" fontWeight={700}>
                        {creditHistory?.total_credit}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Credits This Month
                      </Typography>
                    </Box>
                  </Stack>
                </Paper>
              </Grid>

              <Grid item xs={12} md={4}>
                <Paper sx={{ p: 3, borderRadius: 3 }}>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Description color="warning" />
                    <Box>
                      <Typography variant="h6" fontWeight={600}>
                        AI Screening
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Most Used Feature
                      </Typography>
                    </Box>
                  </Stack>
                </Paper>
              </Grid>
            </Grid>

            {/* Filters */}
            {/* <Grid container spacing={2} mb={3}>
            <Grid item xs={12} sm={6} md={3} lg="auto">
              <TextField
                select
                fullWidth
                size="small"
                label="All Features"
                value={filterFeature}
                onChange={(e) => {
                  setFilterFeature(e.target.value);
                  setUsagePage(1); // Reset page on filter change
                }}
                sx={{ minWidth: { lg: 160 } }}
              >
                {featureOptions.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option === "all" ? "All Features" : option}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6} md={3} lg="auto">
              <TextField
                select
                fullWidth
                size="small"
                label="All Statuses"
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value);
                  setUsagePage(1); // Reset page on filter change
                }}
                sx={{ minWidth: { lg: 160 } }}
              >
                {statusOptions.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option === "all" ? "All Statuses" : option}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} md={6} lg>
              <TextField
                fullWidth
                size="small"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setUsagePage(1); // Reset page on filter change
                }}
                placeholder="Search by description or feature..."
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid> */}

            {/* Table Header */}
            <Paper sx={{ borderRadius: 3, overflow: "hidden" }}>
              <Box sx={{ overflowX: "auto", width: "100%" }}>
                {/* <Box sx={{ minWidth: 800 }}>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "1.5fr 1.5fr 1fr 1fr 1fr",
                    p: 2,
                    fontWeight: 600,
                    background: "#f9fafc",
                  }}
                >
                  <Typography>Date & Time</Typography>
                  <Typography>Feature</Typography>
                  <Typography>Credits</Typography>
                  <Typography>Status</Typography>
                  <Typography>Action</Typography>
                </Box>

                {currentUsageData.length > 0 ? currentUsageData.map((row, index) => (
                  <Box
                    key={index}
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "1.5fr 1.5fr 1fr 1fr 1fr",
                      p: 2,
                      alignItems: "center",
                      borderTop: "1px solid #eee",
                    }}
                  >
                    <Typography variant="body2">{row.date}</Typography>

                    <Box>
                      <Chip
                        label={row.feature}
                        size="small"
                        sx={{
                          background: "#e3f2fd",
                          fontWeight: 500,
                        }}
                      />
                    </Box>

                    <Box>
                      <Chip
                        icon={<Bolt />}
                        label={row.credits}
                        size="small"
                        sx={{
                          background: "#fff3cd",
                          fontWeight: 600,
                        }}
                      />
                    </Box>

                    <Box>
                      <Chip
                        label={row.status}
                        size="small"
                        color={
                          row.status === "Success" ? "success" : "warning"
                        }
                      />
                    </Box>

                    <Button
                      size="small"
                      variant="outlined"
                      sx={{ textTransform: "none", width: "fit-content" }}
                    >
                      Preview
                    </Button>
                  </Box>
                )) : (
                  <Box sx={{ p: 4, textAlign: "center" }}>
                    <Typography color="text.secondary">No records found matching your filters.</Typography>
                  </Box>
                )}
              </Box> */}
                <TableContainer>
                  <MUIDataTable
                    title={''}
                    data={usageData}
                    columns={columns}
                    options={options}
                  />
                </TableContainer>

              </Box>
            </Paper>

            {/* Pagination */}
            {/* {usageTotalPages > 1 && (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
              <Pagination
                count={usageTotalPages}
                page={usagePage}
                onChange={(e, value) => setUsagePage(value)}
                color="primary"
                shape="rounded"
              />
            </Box>
          )} */}

          </Box>
        )}
        {value === 3 && (
          <Box sx={{ p: 4, background: "#f4f6fb", minHeight: "100vh" }}>
            {/* Invoice Card */}
            {/* <Paper
            sx={{
              p: 4,
              borderRadius: 3,
              boxShadow: 2,
            }}
          > */}
            <TableContainer>
              <MUIDataTable
                title={'Invoice History'}
                data={invoices}
                columns={invoiceColumns}
                options={options}
              />
            </TableContainer>

            {/* <Typography variant="h6" fontWeight={600}>
              Invoice History
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              mb={3}
            >
              A record of all past invoices for your account.
            </Typography> */}

            {/* Table Header */}
            {/* <Box
              sx={{
                display: "grid",
                gridTemplateColumns:
                  "1.5fr 1fr 1.5fr 1fr 1fr 0.5fr",
                p: 2,
                fontWeight: 600,
                borderBottom: "1px solid #eee",
              }}
            >
              <Typography>Invoice #</Typography>
              <Typography>Date</Typography>
              <Typography>Plan</Typography>
              <Typography>Amount</Typography>
              <Typography>Status</Typography>
              <Typography>Download</Typography>
            </Box> */}

            {/* Rows */}
            {/* {invoices.slice((invoicePage - 1) * invoicesPerPage, invoicePage * invoicesPerPage).map((inv, index, arr) => (
              <Box key={index}>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns:
                      "1.5fr 1fr 1.5fr 1fr 1fr 0.5fr",
                    p: 2,
                    alignItems: "center",
                  }}
                >
                  <Typography>{inv.id}</Typography>
                  <Typography>{inv.date}</Typography>
                  <Typography>{inv.plan}</Typography>
                  <Typography fontWeight={500}>
                    {inv.amount}
                  </Typography>

                  <Chip
                    label={inv.status}
                    size="small"
                    sx={{
                      backgroundColor:
                        inv.status === "Paid"
                          ? "#d1fae5"
                          : "#fef3c7",
                      color:
                        inv.status === "Paid"
                          ? "#065f46"
                          : "#92400e",
                      fontWeight: 500,
                    }}
                  />

                  <IconButton>
                    <Download />
                  </IconButton>
                </Box>

                {index !== arr.length - 1 && <Divider />}
              </Box>
            ))} */}

            {/* {invoices.length > invoicesPerPage && (
              <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
                <Pagination
                  count={Math.ceil(invoices.length / invoicesPerPage)}
                  page={invoicePage}
                  onChange={(e, val) => setInvoicePage(val)}
                  color="primary"
                  shape="rounded"
                />
              </Box>
            )} */}

            {/* Footer Note */}
            <Typography
              variant="body2"
              color="text.secondary"
              mt={3}
            >
              Contact support if you notice any discrepancies
              in your billing history.
            </Typography>
            {/* </Paper> */}
          </Box>
        )}
        {value === 4 && (
          <Box sx={{ p: 4, background: "#f4f6fb", minHeight: "100vh" }}>

            <ActionCard
              icon={
                <Box
                  sx={{
                    background: "#fff4e5",
                    p: 1.5,
                    borderRadius: "50%",
                    display: "flex",
                  }}
                >
                  <ReportProblem sx={{ color: "#f97316" }} />
                </Box>
              }
              title="Report Subscription Complaint"
              description="Having issues with your subscription? Report billing errors, overcharges, or service issues."
              buttonText="Report a Complaint"
              buttonColor="primary"
            />

            <ActionCard
              icon={
                <Box
                  sx={{
                    background: "#e0f2fe",
                    p: 1.5,
                    borderRadius: "50%",
                    display: "flex",
                  }}
                >
                  <ArrowDownward sx={{ color: "#0284c7" }} />
                </Box>
              }
              title="Downgrade Plan"
              description="Want to switch to a lower plan? Downgrading takes effect at the end of your current billing cycle."
              buttonText="Downgrade Plan"
              buttonColor="primary"
            />

            <ActionCard
              icon={
                <Box
                  sx={{
                    background: "#fee2e2",
                    p: 1.5,
                    borderRadius: "50%",
                    display: "flex",
                  }}
                >
                  <Cancel sx={{ color: "#ef4444" }} />
                </Box>
              }
              title="Cancel Subscription"
              description="Cancel your subscription. You'll retain access until the end of your current billing period."
              buttonText="Cancel Subscription"
              buttonColor="error"
              borderColor="#fecaca"
            />
          </Box>
        )}
        {/* </Grid> */}
        {/* </Grid> */}

        {/* Bottom Info */}
        <Box mt={5} textAlign="center">
          <Typography color="text.secondary">
            Need a custom plan or have questions?
          </Typography>
          <Typography fontWeight={600} mt={1}>
            info@edjobster.com • +91 93199-76569
          </Typography>
        </Box>
        <Backdrop open={updating} sx={{ zIndex: (theme) => theme.zIndex.drawer + 1, color: '#fff' }}>
          <CircularProgress color="inherit" />
          <Typography sx={{ ml: 2 }}>Updating your subscription...</Typography>
        </Backdrop>
        <PaymentSuccessDialog
          open={open}
          onClose={() => setOpen(false)}
          amount={subscriptionData?.plan?.price}
          currency={'INR'}
        />
        <FeaturesDialog
          open={openFeatures}
          onClose={() => setOpenFeatures(false)}
          plan={viewPlan}
        />


      </Box >
    </>
  );
}
