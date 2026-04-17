import React, { useState, useEffect } from 'react';
import { skipToken } from '@reduxjs/toolkit/query/react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';
import Slide from '@mui/material/Slide';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import TextareaAutosize from '@mui/material/TextareaAutosize';
import Select from '@mui/material/Select';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
// eslint-disable-next-line import/no-unresolved
import { useGetCountryQuery, useGetStateQuery, useGetCityQuery } from 'src/redux/services/settings/CountryStateCityService';
import { Autocomplete } from '@mui/material';


const SettingModalAddress = (props) => {
  const { open, handleClose, formData, type, onSubmitData } = props;
  const [fieldValue, setFieldValue] = useState(formData);
  const [countryId, setCountryId] = useState(skipToken);
  const [stateId, setStateId] = useState(skipToken);
  const { data: stateData } = useGetStateQuery(countryId, { skip: !countryId });
  const { data: countryData } = useGetCountryQuery();
  const { data: cityData } = useGetCityQuery(stateId, { skip: !stateId });

  // console.log("formData", formData)
  // console.log("countryId", countryId);


  useEffect(() => {
      setFieldValue(formData);
  }, [formData])

  useEffect(() => {
    if (fieldValue?.country) {
      setCountryId(fieldValue.country);
    }
  }, [fieldValue?.country]);

  useEffect(() => {
    if (fieldValue?.state) {
      setStateId(fieldValue.state);
    }
  }, [fieldValue?.state]);

  const modalCloseHandler = () => {
    handleClose(false);
  };

  const onInputChangeHandler = (e) => {
    const { name, value } = e.target;

    if (name === "country") {
      setCountryId(value);
      setFieldValue({
        ...fieldValue,
        country: value,
        state: "", 
        city: ""   
      });
    } else if (name === "state") {
      setStateId(value);
      setFieldValue({
        ...fieldValue,
        state: value,
        city: "" 
      });
    } else {
      setFieldValue({
        ...fieldValue,
        [name]: value
      });
    }
  };

  const SubmitHanlder = () => {
    onSubmitData(fieldValue);
  }

  return (
    <>
    
      <Dialog
        open={open}
        fullWidth
        maxWidth="sm"
        onClose={() => {
          handleClose(false);
        }}
        aria-labelledby="alertmodalCloseHandler-dialog-title"
        aria-describedby="alert-dialog-description"
        BackdropProps={{ style: { background: 'rgba(0, 0, 0, 0.5)' } }}
      >
      
        
        <div>
          <DialogTitle>{type === "Add" ? "Add Address" : "Update Address"}</DialogTitle>
          <DialogContent>
            <Box sx={{ flexGrow: 1 }}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    autoFocus
                    margin="dense"
                    variant="standard"
                    fullWidth
                    name="name"
                    value={fieldValue.name}
                    label="Name"
                    inputProps={{ maxLength: 50 }}
                    onChange={onInputChangeHandler}
                    helperText={`${fieldValue.name?.length || 0}/50 characters`}
                    FormHelperTextProps={{
                      style: {
                        textAlign: 'right',
                        color: (fieldValue.name?.length || 0) >= 50 ? 'error.main' : 'text.secondary',
                        margin: 0,
                        marginTop: 0.5
                      }
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    autoFocus
                    margin="dense"
                    variant="standard"
                    fullWidth
                    multiline
                    rows={2}
                    name="address"
                    value={fieldValue.address}
                    label="Address"
                    inputProps={{ maxLength: 250 }}
                    onChange={onInputChangeHandler}
                    FormHelperTextProps={{
                      style: {
                        textAlign: 'right',
                        color: (fieldValue.address?.length || 0) >= 250 ? 'error.main' : 'text.secondary',
                        margin: 0,
                        marginTop: 0.5
                      }
                    }}
                    helperText={`${fieldValue.address?.length || 0}/250 characters`}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    autoFocus
                    margin="dense"
                    variant="standard"
                    label="Pincode"
                    fullWidth
                    name="pincode"
                    value={fieldValue.pincode}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '');
                      onInputChangeHandler({ target: { name: 'pincode', value } });
                    }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <FormControl variant="standard" sx={{ m: 1, minWidth: '100%' }}>
                    <Autocomplete
                      id="country-autocomplete"
                      options={countryData?.countries || []}
                      getOptionLabel={(option) => option.name || ''}
                      value={countryData?.countries?.find(item => item.id === fieldValue.country) || null}
                      onChange={(event, newValue) => {
                        onInputChangeHandler({ target: { name: 'country', value: newValue?.id } });
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          variant="standard"
                          label="Country"
                          placeholder="Select the Country"
                        />
                      )}
                      ListboxProps={{
                        style: {
                          maxHeight: '200px',
                          overflow: 'auto',
                        },
                      }}
                    />
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <FormControl variant="standard" sx={{ m: 1, minWidth: '100%' }}>
                    <Autocomplete
                      id="state-autocomplete"
                      options={stateData?.states || []}
                      getOptionLabel={(option) => option.name || ''}
                      value={stateData?.states?.find(item => item.id === fieldValue.state) || null}
                      onChange={(event, newValue) => {
                        onInputChangeHandler({ target: { name: 'state', value: newValue?.id } });
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          variant="standard"
                          label="State"
                          placeholder="Select the State"
                        />
                      )}
                      ListboxProps={{
                        style: {
                          maxHeight: '200px',
                          overflow: 'auto',
                        },
                      }}
                    />
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <FormControl variant="standard" sx={{ m: 1, minWidth: '100%' }}>
                    <Autocomplete
                      id="city-autocomplete"
                      options={cityData?.cities || []}
                      getOptionLabel={(option) => option.name || ''}
                      value={cityData?.cities?.find(item => item.id === fieldValue.city) || null}
                      onChange={(event, newValue) => {
                        onInputChangeHandler({ target: { name: 'city', value: newValue?.id } });
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          variant="standard"
                          label="City"
                          placeholder="Select the City"
                        />
                      )}
                      ListboxProps={{
                        style: {
                          maxHeight: '200px',
                          overflow: 'auto',
                        },
                      }}
                    />
                  </FormControl>
                </Grid>
              </Grid>
            </Box>
          </DialogContent>
        </div>
        <DialogActions style={{position: "relative", marginTop: "25px"}}>
            <Box>
              <Button onClick={modalCloseHandler} autoFocus variant="outlined" style={{ marginRight: 5 }}>
                Cancel
              </Button>
              <Button onClick={SubmitHanlder} variant="contained">
                {type === "Add" ? "Add Address" : "Update Address"}
              </Button>
            </Box>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default SettingModalAddress;
