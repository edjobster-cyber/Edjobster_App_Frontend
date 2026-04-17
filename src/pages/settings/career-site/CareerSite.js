import React, { useEffect, useState } from "react";
import {
  Box,
  Grid,
  TextField,
  Button,
  Card,
  CardContent,
  Typography,
  IconButton,
  InputAdornment,
  Stack,
  Container,
  Tabs,
  TableContainer,
  ListItem,
  Tab,
} from "@mui/material";
import { skipToken } from '@reduxjs/toolkit/query/react';
import { ArrowBackIos } from "@mui/icons-material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CloseIcon from "@mui/icons-material/Close";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import TwitterIcon from "@mui/icons-material/Twitter";
import FacebookIcon from "@mui/icons-material/Facebook";
import InstagramIcon from "@mui/icons-material/Instagram";
import { TabContext } from "@mui/lab";
import { GridToolbar } from "@mui/x-data-grid";
import { useNavigate } from "react-router-dom";
import MUIDataTable from "mui-datatables";
import { useGetCompanyInfoQuery, useUpdateCompanyInfoMutation } from "../../../redux/services/settings/CareerSiteService";
import { useGetCountryQuery, useGetStateQuery, useGetCityQuery } from '../../../redux/services/settings/CountryStateCityService';
import { showToast } from "../../../utils/toast";
import AddCompany from "./AddCompany";
import Iconify from "../../../components/Iconify";
import { useLazyCheckFeatureAvailabilityQuery } from "../../../redux/services/feature/FeatureService";

// TabPanel.propTypes = {
//     children: PropTypes.node,
//     index: PropTypes.number.isRequired,
//     value: PropTypes.number.isRequired,
// };

function a11yProps(index) {
  const indexStr = index.toString();
  return {
    id: `simple-tab-${indexStr}`,
    'aria-controls': `simple-tabpanel-${indexStr}`,
    value: indexStr
  };
}

const CareerSite = () => {

  const navigate = useNavigate()
  const [countryId, setCountryId] = useState("");
  const [stateId, setStateId] = useState("");
  const [cityId, setCityId] = useState("");

  const [updateCompanyInfo, { isLoading: isUpdatingCompany }] = useUpdateCompanyInfoMutation();
  const { data, refetch, isLoading: isLoadingCompanyInfo, isError } = useGetCompanyInfoQuery();

  const { data: countryData, refetch: refetchCountryData } = useGetCountryQuery();
  const { data: stateData, refetch: refetchStateData } = useGetStateQuery(countryId || skipToken);
  const { data: cityData, refetch: refetchCityData } = useGetCityQuery(stateId || skipToken);
  const [triggerFeatureCheck, { data: featureData }] = useLazyCheckFeatureAvailabilityQuery();

  const [form, setForm] = useState({
    company: "",
    tagline: "",
    website: "",
    address: "",
    landmark: "",
    country: "India",
    sector: "",
    state: "",
    city: "",
    pincode: "",
    careerUrl: "",
    about: "",
    country_id: "",
    state_id: "",
    city_id: "",
    linkedin: "",
    twitter: "",
    facebook: "",
    instagram: "",

  });

  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState("");

  const [bannerFile, setBannerFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState("");
  const [tabIndex, setTabIndex] = useState("0");

  const iframe = `<iframe src="${process.env.REACT_APP_JOB_BASE_URL}company/${data?.companies?.id}?type=iframe" title="${data?.companies?.name}" width="100% !important" height="100% !important" frameborder="0" marginheight="0" marginwidth="0">Loading…</iframe>`
  const navigateCancel = () => {
    navigate("/dashboard/InstituteSettings/settings")
  }

  const tabs = [];
  // Add loading state check and null check for data
  if (isError) {
    // Handle error state if needed
    console.error("Error loading company data");
  } else if (data) {
    if (data.role === "superuser") {
      tabs.push(<Tab key="company-list" label="Company List" {...a11yProps(0)} />);
      tabs.push(<Tab key="add-company" label="Add Company" {...a11yProps(1)} />);
    }
    if (data.role === "admin" || data.role === "trialuser") {
      tabs.push(<Tab key="company-details" label="Company Details" {...a11yProps(tabs.length)} />);
    }
  }

  const columns = [
    { name: "id", label: "ID", options: { display: false } },
    { name: "name", label: "Company Name" },
    { name: "admin_email", label: "Admin Email" },
    { name: "phone", label: "Phone" },
    { name: "address", label: "Address" },
    { name: "city_name", label: "City" },
    { name: "state_name", label: "State" },
    { name: "country_name", label: "Country" },
    { name: "website", label: "Website" },
    { name: "pincode", label: "Pincode" },
    {
      name: "update",
      label: "Update Company",
      options: {
        customBodyRender: (value, tableMeta, updateValue) => (

          <Button
            style={{ minWidth: 0 }}
            // type="submit"
            onClick={() => handleUpdateCompany(tableMeta.rowData[0])}
          >
            <ListItem style={{ color: '#fff', padding: '0px', minWidth: 0 }}>
              <Iconify icon="ep:edit" width={24} height={24} color={'blue'} />
            </ListItem>
          </Button>

        ),
      },
    },
    // { name: "description", label: "Description" },
  ];

  const options = {
    filterType: 'dropdown',
    responsive: 'standard', // or 'vertical', 'simple'
    filter: true,
    download: true,
    print: true,
    tableBodyHeight: '400px', // Adjust as needed
    tableBodyMaxHeight: '600px', // Adjust as needed
    selectableRows: 'multiple',
    rowsPerPage: 10, // Adjust as needed
    rowsPerPageOptions: [10, 20, 30], // Adjust as needed
    customToolbarSelect: () => { }, // Customize toolbar if needed
    viewColumns: true,
  }

  const handleUpdateCompany = (companyId) => {
    navigate(`/dashboard/career-site/update/${companyId}`);
  };

  useEffect(() => {
    refetch();
    triggerFeatureCheck("Employer_Branding,file_storage_per_organization");
  }, [triggerFeatureCheck]);

  // Initialize form data when data is loaded
  useEffect(() => {
    if (data && (data.companies || !isLoadingCompanyInfo)) {
      const c = data.companies;

      setForm({
        company: c.name,
        domain: c.domain,
        website: c.website,
        email: c.email,
        about: c.description,
        phone: c.phone,
        address: c.address,
        sector: c.sector,
        landmark: c.landmark,
        pincode: c.pincode,
        city_id: c.city_id,
        state_id: c.state_id,
        country_id: c.country_id,
        companyId: c.id,
        linkedin: c.linkedin,
        twitter: c.twitter,
        facebook: c.facebook,
        instagram: c.instagram,
        logo: c.logo,
        banner: c.banner,
      });

      // Update state values
      setCountryId(c.country_id || "");
      setStateId(c.state_id || "");
      setCityId(c.city_id || "");

      // Set logo and banner preview from server
      if (c.logo) setLogoPreview(c.logo);
      if (c.banner) setBannerPreview(c.banner);
    }
  }, [data]);

  // Refetch country data when countryId changes
  useEffect(() => {
    if (countryId) {
      refetchCountryData();
    }
  }, [countryId, refetchCountryData]);

  // Refetch state data when stateId changes
  useEffect(() => {
    if (stateId) {
      refetchStateData(stateId);
    }
  }, [stateId, refetchStateData]);

  // Refetch city data when cityId changes
  useEffect(() => {
    if (cityId) {
      refetchCityData(cityId);
    }
  }, [cityId, refetchCityData]);

  const handleInput = (field, value) => {
    setForm({ ...form, [field]: value });
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  // Handle Banner Upload
  const handleBannerUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setBannerFile(file);
      setBannerPreview(URL.createObjectURL(file));
    }
  };




  const hangeChangeTabIndex = (e, newValue) => setTabIndex(newValue)

  const submitCompany = async () => {
    const formData = new FormData();

    // TEXT FIELDS
    Object.keys(form).forEach((key) => {
      if (key !== "logo" && key !== "banner") {
        formData.append(key, form[key]);
      }
    });

    // LOGO FIX
    if (logoFile) {
      formData.append("logo", logoFile); // NEW UPLOADED FILE
    } else if (form.logo) {
      formData.append("logo", form.logo); // SEND OLD URL
    }

    // BANNER FIX
    if (bannerFile) {
      formData.append("banner", bannerFile);
    } else if (form.banner) {
      formData.append("banner", form.banner);
    }

    formData.append("companyId", form.companyId);

    try {
      const res = await updateCompanyInfo(formData).unwrap();
      showToast("success", "Company Updated Successfully");
    } catch (err) {
      showToast("error", "Update failed!");
    }
  };

  const sectorOptions = [
    { value: "real_estate", label: "Real Estate" },
    { value: "banking_finance", label: "Banking & Finance" },
    { value: "construction", label: "Construction" },
    { value: "arts_entertainment", label: "Arts & Entertainment" },
    { value: "automotive", label: "Automotive" },
    { value: "childcare", label: "Childcare" },
    { value: "healthcare", label: "Healthcare" },
    { value: "media_pr", label: "Media & PR" },
    { value: "accounting", label: "Accounting" },
    { value: "energy", label: "Energy" },
    { value: "purchasing", label: "Purchasing" },
    { value: "manufacturing_production", label: "Manufacturing & Production" },
    { value: "legal", label: "Legal" },
    { value: "it_software", label: "IT & Software" },
    { value: "sales", label: "Sales" },
    { value: "insurance", label: "Insurance" },
    { value: "human_resources", label: "Human Resources" },
    { value: "marketing", label: "Marketing" },
    { value: "retail_wholesale", label: "Retail, Wholesale & Stocking" },
    { value: "medical", label: "Medical" },
    { value: "maintenance_installation", label: "Installation & Maintenance" },
    { value: "mining", label: "Mining" },
    { value: "civil_engineering", label: "Civil Engineering" },
    { value: "tourism_hospitality", label: "Hospitality & Tourism" },
    { value: "project_management", label: "Project Management" },
    { value: "architecture", label: "Architecture" },
    { value: "aviation", label: "Aviation" },
    { value: "catering", label: "Catering" },
    { value: "chemical_engineering", label: "Chemical Engineering" },
    { value: "electrical_engineering", label: "Electrical Engineering" },
    { value: "information_security", label: "Information Security" },
    { value: "mechanical_engineering", label: "Mechanical Engineering" },
    { value: "administrative_assistance", label: "Administrative Assistance" },
    { value: "agriculture_forestry", label: "Agriculture & Forestry" },
    { value: "apprenticeships_trainee", label: "Apprenticeships & Trainee" },
    { value: "beauty_wellness", label: "Beauty & Wellness" },
    { value: "charity_voluntary", label: "Charity & Voluntary" },
    { value: "cleaning_sanitation", label: "Cleaning & Sanitation" },
    { value: "customer_service_helpdesk", label: "Customer Service & Helpdesk" },
    { value: "dental", label: "Dental" },
    { value: "documentation", label: "Documentation" },
    { value: "driving_transport", label: "Driving & Transport" },
    { value: "education_teaching", label: "Education & Teaching" },
    { value: "fmcg", label: "FMCG" },
    { value: "government_public_sector", label: "Government & Public Sector" },
    { value: "graduate", label: "Graduate" },
    { value: "industrial_engineering", label: "Industrial Engineering" },
    { value: "logistics_warehousing", label: "Logistics & Warehousing" },
    { value: "management", label: "Management" },
    { value: "management_consultancy", label: "Management Consultancy" },
    { value: "nursing", label: "Nursing" },
    { value: "oil_gas", label: "Oil & Gas" },
    { value: "recruitment_consultancy", label: "Recruitment Consultancy" },
    { value: "scientific_research_development", label: "Scientific Research & Development" },
    { value: "security_public_safety", label: "Security & Public Safety" },
    { value: "social_science", label: "Social Science" },
    { value: "telecoms", label: "Telecoms" },
    { value: "translation_multilingual", label: "Translation & Multilingual" },
    { value: "veterinary", label: "Veterinary" },
    { value: "therapy", label: "Therapy" },
    { value: "military_public_safety", label: "Military & Public Safety" },
    { value: "leisure_sports", label: "Leisure & Sports" },
    { value: "community_social_care", label: "Community & Social Care" },
    { value: "creative_digital", label: "Creative & Digital" },
    { value: "ecommerce_social_media", label: "E-Commerce & Social Media" },
    { value: "pharmaceutical", label: "Pharmaceutical" },
    { value: "crypto_blockchain", label: "Crypto & Blockchain" },
    { value: "ai_emerging_technologies", label: "AI & Emerging Technologies" },
    { value: "sports", label: "Sports" },
    { value: "hybrid", label: "Hybrid" },
    { value: "other", label: "Other" },
  ];


  return (
    <Box p={2}>
      <Stack direction="row" alignItems="center">
        <div className="backbutton tt-back" style={{ display: "flex" }}>
          <ArrowBackIos
            onClick={navigateCancel}
            sx={{
              cursor: "pointer"
            }}
          />
        </div>
        {/* <h1 style={{ backgroundColor: '#f0f0f0', borderRadius: '8px' }}>
                    Carrer Site
                </h1> */}
        <Typography
          variant="h3"
          color="textPrimary"
          sx={{
            width: '300px',
            textDecorationLine: 'underline',
            backgroundColor: 'transparent !important'
          }}
        >
          Career Site
        </Typography>
        {/* {tabIndex === 1 && <Button onClick={_ => setModalOpen(true)}>Add Testimony</Button>} */}
      </Stack>
      <TabContext value={tabIndex}>
        <Tabs
          value={tabIndex}
          onChange={(e, newValue) => setTabIndex(newValue)}
          sx={{ display: "flex", justifyContent: "center" }}
        >
          {tabs}
        </Tabs>

        {data?.role === "superuser" && (
          <div role="tabpanel" hidden={tabIndex !== "0"}>
            {tabIndex === "0" && (
              <Card sx={{ borderRadius: 3, boxShadow: "0 1px 6px rgba(0,0,0,0.1)" }}>
                <CardContent>
                  {Array.isArray(data?.companies) ? (
                    <MUIDataTable
                      title="Company List"
                      data={data.companies}
                      columns={columns}
                      options={{
                        ...options,
                        responsive: 'standard',
                        scrollY: '400px',
                        scrollX: true,
                      }}
                      components={{ Toolbar: GridToolbar }}
                    />
                  ) : (
                    <Typography>No data available</Typography>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {data?.role === "superuser" && (
          <div role="tabpanel" hidden={tabIndex !== "1"}>
            {tabIndex === "1" && (
              <Card sx={{ borderRadius: 3, boxShadow: "0 1px 6px rgba(0,0,0,0.1)" }}>
                <CardContent>
                  <AddCompany />
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </TabContext>

      {data?.role !== "superuser" && (
        <Card sx={{ borderRadius: 3, boxShadow: "0 1px 6px rgba(0,0,0,0.1)" }}>
          <CardContent>
            <Typography variant="h6" mb={2} fontWeight="bold">
              Company Details
            </Typography>

            <Grid container spacing={2}>
              {/* Institute Name */}
              <Grid item xs={6}>
                <TextField
                  label="Institute Name"
                  fullWidth
                  value={form.company}
                  onChange={(e) => handleInput("name", e.target.value)}
                />
              </Grid>
              {/* Tagline */}
              <Grid item xs={6}>
                <TextField
                  label="Tagline"
                  fullWidth
                  value={form.tagline || ''}
                  onChange={(e) => {
                    if (e.target.value.length <= 50) {
                      handleInput("tagline", e.target.value);
                    }
                  }}
                  inputProps={{ maxLength: 50 }}
                  helperText={`${form.tagline?.length || 0}/50 characters`}
                />
              </Grid>

              {/* Company Logo */}
              {/* Company Logo */}
              <Grid item xs={3}>
                <Typography fontWeight={600} mb={1}>
                  Company Logo
                </Typography>

                <Box
                  sx={{
                    width: 150,
                    height: 150,
                    border: "2px dashed #bfbfbf",
                    borderRadius: "10px",
                    position: "relative",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mb: 1,
                  }}
                >
                  {logoPreview ? (
                    <>
                      <img
                        src={logoPreview}
                        alt="logo preview"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                      <IconButton
                        size="small"
                        disabled={isUpdatingCompany || !featureData?.isAvailable}
                        sx={{
                          position: "absolute",
                          top: 4,
                          right: 4,
                          bgcolor: "white",
                        }}
                        onClick={() => {
                          setLogoPreview("");
                          setLogoFile(null);
                        }}
                      >
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    </>
                  ) : (
                    <Typography color="gray">Upload</Typography>
                  )}
                </Box>

                <Button variant="outlined" component="label" sx={{ mr: 2 }} disabled={isUpdatingCompany || !featureData?.isAvailable}>
                  Choose File
                  <input type="file" hidden accept="image/*" onChange={handleLogoUpload} />
                </Button>

                {logoFile && <span>{logoFile.name}</span>}

                <Typography mt={1} color="gray">
                  Recommended size: 200x200px. Max file size: 2MB
                </Typography>
              </Grid>

              {/* Banner Image */}
              <Grid item xs={9}>
                <Typography fontWeight={600} mb={1}>
                  Banner Image
                </Typography>

                <Box
                  sx={{
                    width: "100%",
                    height: 150,
                    border: "2px dashed #bfbfbf",
                    borderRadius: "10px",
                    position: "relative",
                    overflow: "hidden",
                    mb: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {bannerPreview ? (
                    <>
                      <img
                        src={bannerPreview}
                        alt="banner preview"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                      <IconButton
                        size="small"
                        disabled={isUpdatingCompany || !featureData?.isAvailable}
                        sx={{
                          position: "absolute",
                          top: 4,
                          right: 4,
                          bgcolor: "white",
                        }}
                        onClick={() => {
                          setBannerPreview("");
                          setBannerFile(null);
                        }}
                      >
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    </>
                  ) : (
                    <Typography color="gray">Upload Banner</Typography>
                  )}
                </Box>

                <Button variant="outlined" component="label" sx={{ mr: 2 }} disabled={isUpdatingCompany || !featureData?.isAvailable}>
                  Choose File
                  <input type="file" hidden accept="image/*" onChange={handleBannerUpload} />
                </Button>

                {bannerFile && <span>{bannerFile.name}</span>}

                <Typography mt={1} color="gray">
                  Recommended size: 1200x400px. Max file size: 5MB
                </Typography>
              </Grid>



              {/* About */}
              <Grid item xs={12}>
                <Typography mb={1} fontWeight={500}>
                  About
                </Typography>
                <TextField
                  multiline
                  minRows={4}
                  fullWidth
                  placeholder="Tell us about your company..."
                  value={form.about}
                  onChange={(e) => handleInput("about", e.target.value)}
                />
              </Grid>

              {/* Website */}
              <Grid item xs={12}>
                <TextField
                  label="Institute Website"
                  fullWidth
                  value={form.website}
                  onChange={(e) => handleInput("website", e.target.value)}
                />
              </Grid>

              {/* Address */}
              <Grid item xs={12}>
                <TextField
                  label="Institute Address"
                  fullWidth
                  value={form.address}
                  onChange={(e) => handleInput("address", e.target.value)}
                />
              </Grid>

              {/* Landmark */}
              <Grid item xs={12}>
                <TextField
                  label="Address Landmark"
                  fullWidth
                  value={form.landmark}
                  onChange={(e) => handleInput("landmark", e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  label="Sector"
                  name="sector"
                  value={form.sector || ''}
                  onChange={(e) => setForm({ ...form, sector: e.target.value })}
                  SelectProps={{ native: true }}
                >
                  <option value="">Select Sector</option>
                  {sectorOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </TextField>
              </Grid>
              {/* Country */}
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  label="Country"
                  value={countryId}
                  onChange={(e) => setCountryId(e.target.value)}
                  SelectProps={{ native: true }}
                >
                  <option value="">Select Country</option>

                  {countryData?.countries?.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </TextField>
              </Grid>


              {/* State */}
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  label="State"
                  value={stateId}
                  onChange={(e) => setStateId(e.target.value)}
                  disabled={!countryId}
                  SelectProps={{ native: true }}
                >
                  <option value="">Select State</option>

                  {stateData?.states?.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </TextField>
              </Grid>


              {/* City */}
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  label="City"
                  value={cityId}
                  onChange={(e) => setCityId(e.target.value)}
                  disabled={!stateId}
                  SelectProps={{ native: true }}
                >
                  <option value="">Select City</option>

                  {cityData?.cities?.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.name}
                    </option>
                  ))}
                </TextField>
              </Grid>


              {/* Pincode */}
              <Grid item xs={12} md={6}>
                <TextField
                  label="Pincode"
                  fullWidth
                  value={form.pincode}
                  onChange={(e) => handleInput("pincode", e.target.value)}
                />
              </Grid>

              <Grid item xs={12}>
                <Typography fontWeight={700} mb={1} sx={{ fontSize: 18 }}>
                  Social Media Links
                </Typography>
              </Grid>

              {/* LinkedIn */}
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="LinkedIn"
                  value={form.linkedin}
                  onChange={(e) => handleInput("linkedin", e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LinkedInIcon color="primary" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              {/* Twitter */}
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Twitter"
                  value={form.twitter}
                  onChange={(e) => handleInput("twitter", e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <TwitterIcon color="primary" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              {/* Facebook */}
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Facebook"
                  value={form.facebook}
                  onChange={(e) => handleInput("facebook", e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <FacebookIcon color="primary" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              {/* Instagram */}
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Instagram"
                  value={form.instagram}
                  onChange={(e) => handleInput("instagram", e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <InstagramIcon color="primary" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              {/* Career URL */}
              <Grid item xs={12}>
                <Typography mb={1} fontWeight={500}>
                  Career Site URL
                </Typography>
                <TextField
                  fullWidth
                  value={`${process.env.REACT_APP_JOB_BASE_URL}company/${form.companyId}`}
                  readOnly
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => navigator.clipboard.writeText(`${process.env.REACT_APP_JOB_BASE_URL}company/${form.companyId}`)}
                        >
                          <ContentCopyIcon />
                        </IconButton>

                        <IconButton
                          onClick={() => window.open(`${process.env.REACT_APP_JOB_BASE_URL}company/${form.companyId}`, "_blank")}
                        >
                          <VisibilityIcon />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <Typography mb={1} fontWeight={500}>
                  Career Site Iframe
                </Typography>
                <TextField
                  fullWidth
                  value={iframe}
                  readOnly
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => navigator.clipboard.writeText(iframe)}
                        >
                          <ContentCopyIcon />
                        </IconButton>

                        <IconButton
                          onClick={() => window.open(iframe)}
                        >
                          <VisibilityIcon />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              {/* Submit Button */}
              <Grid item xs={3} sx={{ alignSelf: "flex-end" }}>
                <Button
                  variant="contained"
                  fullWidth
                  sx={{ borderRadius: 2 }}
                  onClick={submitCompany}
                >
                  {isUpdatingCompany ? "Updating..." : "Update Company"}
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}
    </Box>
  );
}

export default CareerSite;
