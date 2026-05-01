import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Typography,
  Grid,
  FormControl,
  MenuItem,
  Select,
} from '@mui/material';

const menuProps = {
  PaperProps: {
    style: {
      maxHeight: 250,
    },
  },
};

const CompanyDetailsDialog = ({
  open,
  onClose,
  initialData = {},
  countries = [],
  states = [],
  cities = [],
  onSave,
  featureData,
  isLoading = false,
  onCountryChange,
  onStateChange
}) => {
  const [formData, setFormData] = useState({
    companyName: initialData.name || '',
    companyDomain: initialData.domain || '',
    companyLogo: initialData.logo || '',
    companyWebsite: initialData.website || '',
    companyAddress: initialData.address || '',
    companyLandmark: initialData.landmark || '',
    companySector: initialData.sector || '',
    companyAbout: initialData.description || '',
    selectedCountryId: initialData.country || '',
    selectedStateId: initialData.state || '',
    selectedCityId: initialData.city || '',
    companyPincode: initialData.pincode || '',
  });

  const [logoFile, setLogoFile] = useState(null);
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


  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Call parent's state update functions when country or state changes
    if (name === 'selectedCountryId' && onCountryChange) {
      onCountryChange(value);
    } else if (name === 'selectedStateId' && onStateChange) {
      onStateChange(value);
    }
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          companyLogo: reader.result
        }));
      };
      reader.readAsDataURL(file);
      setLogoFile(file);
    }
  };

  const handleSubmit = () => {
    onSave({
      ...formData,
      logoFile
    });
  };

  const isFormValid = () => {
    return (
      formData.companyName &&
      formData.companyDomain &&
      formData.companyWebsite &&
      formData.companyAddress &&
      formData.selectedCountryId &&
      formData.selectedStateId &&
      formData.selectedCityId &&
      formData.companyPincode &&
      formData.companySector
    );
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={false}
      scroll="paper"
      PaperProps={{
        sx: {
          position: 'fixed',
          right: 0,
          top: 0,
          m: 0,
          mt: "120px",
          height: "86vh",
          width: { xs: '100%', sm: 720 },
          borderRadius: 0,
          bgcolor: (theme) => theme.palette.background.paper,
          borderLeft: (theme) => `1px solid ${theme.palette.divider}`,
          boxShadow: (theme) => theme.shadows[8],
        }
      }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="h6">Let's quickly update your company details</Typography>
          <Typography variant="body2" color="text.secondary">Immediately start hiring in 2 minutes</Typography>
        </Box>
        {/* <IconButton aria-label="close" onClick={onClose} size="small">
          <CloseIcon />
        </IconButton> */}
      </DialogTitle>
      <DialogContent dividers sx={{ height: 'calc(100vh - 64px - 72px)', overflowY: 'auto' }}>
        <TextField
          fullWidth
          label="Company Name"
          margin="normal"
          size="small"
          name="companyName"
          value={formData.companyName}
          onChange={handleChange}
          required
        />
        <TextField
          fullWidth
          label="Company Domain (e.g. @example.com)"
          margin="normal"
          size="small"
          name="companyDomain"
          value={formData.companyDomain}
          onChange={handleChange}
          required
        />
        <Box mt={1}>
          <Typography variant="subtitle2" sx={{ mb: 1 }}>Company Logo</Typography>
          {formData.companyLogo && (
            <Box mb={1}>
              <img
                src={formData.companyLogo}
                alt="logo"
                style={{
                  maxHeight: 60,
                  maxWidth: '100%',
                  objectFit: 'contain'
                }}
              />
            </Box>
          )}
          <Button variant="outlined" component="label" disabled={!featureData?.isAvailable}>
            Upload Logo
            <input
              hidden
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
            />
          </Button>
        </Box>
        <TextField
          fullWidth
          label="Website Link (https://...)"
          margin="normal"
          size="small"
          name="companyWebsite"
          value={formData.companyWebsite}
          onChange={handleChange}
          required
        />
        <TextField
          fullWidth
          label="Address"
          margin="normal"
          size="small"
          name="companyAddress"
          value={formData.companyAddress}
          onChange={handleChange}
          required
          multiline
          rows={2}
        />
        <FormControl fullWidth margin="normal" size="small" required>
          <Select
            name="companySector"
            displayEmpty
            value={formData.companySector}
            onChange={handleChange}
            MenuProps={menuProps}
          >
            <MenuItem value="">Select Sector</MenuItem>
            {sectorOptions.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}

          </Select>
        </FormControl>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth margin="normal" size="small" required>
              <Select
                name="selectedCountryId"
                displayEmpty
                value={formData.selectedCountryId}
                onChange={handleChange}
                MenuProps={menuProps}
              >
                <MenuItem value="">Select Country</MenuItem>
                {countries.map((country) => (
                  <MenuItem key={country.id} value={country.id}>
                    {country.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth margin="normal" size="small" disabled={!formData.selectedCountryId} required>
              <Select
                name="selectedStateId"
                displayEmpty
                value={formData.selectedStateId}
                onChange={handleChange}
                MenuProps={menuProps}
              >
                <MenuItem value="">Select State</MenuItem>
                {states.map((state) => (
                  <MenuItem key={state.id || state.pk || state.value} value={state.id || state.pk || state.value}>
                    {state.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth margin="normal" size="small" disabled={!formData.selectedStateId} required>
              <Select
                name="selectedCityId"
                displayEmpty
                value={formData.selectedCityId}
                onChange={handleChange}
                MenuProps={menuProps}
              >
                <MenuItem value="">Select City</MenuItem>
                {cities.map((city) => (
                  <MenuItem key={city.id || city.pk || city.value} value={city.id || city.pk || city.value}>
                    {city.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Pincode"
              margin="normal"
              size="small"
              name="companyPincode"
              value={formData.companyPincode}
              onChange={handleChange}
              required
            />
          </Grid>
        </Grid>
        <TextField
          fullWidth
          label="Landmark"
          margin="normal"
          size="small"
          name="companyLandmark"
          value={formData.companyLandmark}
          onChange={handleChange}
        />
        <TextField
          fullWidth
          label="About Company"
          margin="normal"
          size="small"
          name="companyAbout"
          value={formData.companyAbout}
          onChange={handleChange}
          multiline
          minRows={3}
        />
      </DialogContent>
      <DialogActions sx={{
        position: 'sticky',
        bottom: 0,
        left: 0,
        right: 0,
        p: 2,
        bgcolor: 'background.paper',
        borderTop: (theme) => `1px solid ${theme.palette.divider}`,
        display: 'flex',
        justifyContent: 'flex-end',
        gap: 2,
        zIndex: 1
      }}>
        {/* <Button
          onClick={onClose}
          disabled={isLoading}
          variant="outlined"
          size="large"
          sx={{ minWidth: 120 }}
        >
          Cancel
        </Button> */}
        <Button
          onClick={handleSubmit}
          variant="contained"
          color="primary"
          size="large"
          disabled={!isFormValid() || isLoading}
          sx={{ minWidth: 180 }}
        >
          {isLoading ? 'Saving...' : 'Save & Continue'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CompanyDetailsDialog;  
