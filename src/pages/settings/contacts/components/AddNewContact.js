import React, { useEffect, useState } from 'react';
import { LoadingButton } from '@mui/lab';
import { Button, Box, Dialog, DialogActions, DialogContent, DialogTitle, Grid, TextField, FormControl, FormHelperText, InputLabel } from '@mui/material';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';

const AddNewContact = (props) => {
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [emailError, setEmailError] = useState('');
  const { open, handleClose, textboxlabel, loadingbtn, formstagedata, onsubmit, type, companyName, data } = props;
  const [formData, setFormData] = useState({
    id: data?.id || null,
    name: data?.name || '',
    email: data?.email || '',
    mobile: data?.mobile || '',
  });

  const isFormValid = () =>
    !emailError && !errorMessage && formData.name && formData.email && formData.mobile;

  const handleChange = (name, value, country) => {
    if (name === 'mobile') {
      setFormData((prev) => ({ ...prev, [name]: value }));
      if (!value) {
        setErrorMessage('Phone number is required');
        return;
      }

      const digitsOnly = value.replace(/[^\d]/g, '');

      if (country && country.format) {
        // '.' in format = every digit position including dial code
        // e.g. India "+.. .....-....." → 12 dots = 2 (dial code) + 10 (subscriber)
        const totalExpected = country.format.replace(/[^.]/g, '').length;
        const subscriberExpected = totalExpected - country.dialCode.length;
        const subscriberEntered = digitsOnly.length - country.dialCode.length;

        if (digitsOnly.length < totalExpected) {
          setErrorMessage(`Phone number too short (${subscriberEntered}/${subscriberExpected} digits)`);
        } else if (digitsOnly.length > totalExpected) {
          setErrorMessage(`Phone number too long (${subscriberEntered}/${subscriberExpected} digits)`);
        } else {
          setErrorMessage('');
        }
      } else if (digitsOnly.length < 8) {
        setErrorMessage('Phone number is too short');
      } else if (digitsOnly.length > 15) {
        setErrorMessage('Phone number is too long');
      } else {
        setErrorMessage('');
      }
    } else if (name === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (emailRegex.test(value)) {
        setEmailError('');
        setFormData((prev) => ({ ...prev, [name]: value }));
      } else {
        setEmailError('Please enter a valid email address.');
        setFormData((prev) => ({ ...prev, [name]: value }));
      }
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  useEffect(() => {
    if (data) {
      setFormData({
        id: data?.id,
        name: data?.name,
        email: data?.email,
        mobile: data?.mobile,
      });
    } else {
      setFormData({
        id: null,
        name: '',
        email: '',
        mobile: '',
      });
    }
  }, [data]);

  return (
    <>
      <Dialog
        open={open}
        fullWidth
        maxWidth="sm"
        onClose={handleClose}
        aria-labelledby="alertmodalCloseHandler-dialog-title"
        aria-describedby="alert-dialog-description"
        BackdropProps={{ style: { background: 'rgba(0, 0, 0, 0.5)' } }}
      >
        <div>
          <DialogTitle>{textboxlabel || 'Update Contact'}</DialogTitle>
          <DialogContent>
            <Box sx={{ flexGrow: 1 }}>
              <Grid container spacing={2} mt={1}>
                <Grid item xs={12}>
                  <TextField
                    id="Add Contact"
                    label='Contact Name'
                    variant="outlined"
                    fullWidth
                    onChange={(e) => handleChange('name', e.target.value)}
                    value={formData?.name}
                  />
                  <TextField
                    sx={{
                      marginTop: '20px',
                    }}
                    id="Add Contact"
                    label='Contact Email'
                    variant="outlined"
                    fullWidth
                    onChange={(e) => handleChange('email', e.target.value)}
                    value={formData?.email}
                    error={emailError !== ''}
                    helperText={emailError}
                  />
                  {/* <TextField
                    sx={{
                      marginTop: '20px',
                    }}
                    id="phone"
                    label={data ? 'Edit Contact Phone number' : 'Add Contact Phone number'}
                    variant="outlined"
                    fullWidth
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '');
                      handleChange('mobile', value);
                    }}
                    value={formData?.mobile}
                    error={errorMessage !== ''}
                    helperText={errorMessage}
                  /> */}
                  <FormControl variant="standard" fullWidth sx={{ marginTop: '20px' }} error={errorMessage !== ''}>
                    <InputLabel
                      shrink
                      sx={{
                        transform: 'translate(0, -1.5px) scale(0.75)',
                        transformOrigin: 'top left'
                      }}
                    >
                      Mobile number
                    </InputLabel>
                    <PhoneInput
                      country={'in'}
                      onChange={(value, country) => {
                        handleChange('mobile', value, country);
                      }}
                      inputStyle={{
                        width: '100%',
                        height: '32px',
                        fontSize: '16px',
                        borderTop: 'none',
                        borderLeft: 'none',
                        borderRight: 'none',
                        borderBottom: errorMessage !== '' ? '1px solid rgba(255, 0, 0, 0.42)' : '1px solid rgba(0, 0, 0, 0.42)',
                        borderRadius: '0',
                        backgroundColor: 'transparent',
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
                        onBlur: () => setErrorMessage('')
                      }}
                      value={formData?.mobile || ''}
                    />
                    {errorMessage !== '' && (
                      <FormHelperText>{errorMessage}</FormHelperText>
                    )}
                  </FormControl>
                </Grid>
              </Grid>
            </Box>
          </DialogContent>
          <DialogActions sx={{ position: 'relative' }}>
            <Box>
              <Button onClick={handleClose} autoFocus variant="outlined" style={{ marginRight: 5 }}>
                Cancel
              </Button>

              <LoadingButton
                onClick={() => onsubmit(formData)}
                variant="contained"
                loading={loadingbtn}
                disabled={!isFormValid()}
              >
                {formData.id ? 'Update' : 'Add'}
              </LoadingButton>
            </Box>
          </DialogActions>
        </div>
      </Dialog>
    </>
  );
};

export default AddNewContact;
