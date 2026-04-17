import React, { useState, forwardRef, useEffect } from 'react'
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, Grid, Typography, TextField, Select, Autocomplete,useTheme, useMediaQuery } from '@mui/material';
import DialogTitle from '@mui/material/DialogTitle';
import Iconify from '../Iconify';


const AssignJobModel = (props) => {
    const { open, handleClose, jobs, handleChange, value, handleSubmit, name } = props;
    const theme = useTheme();
    const [selectedValue, setSelectedValue] = useState(null);
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const isDesktop = useMediaQuery(theme.breakpoints.down('lg'));

    useEffect(() => {
        if (open) {
            setSelectedValue(null); // Reset value when dialog opens
        }
    }, [open]);

    return (
        <>
            <Dialog open={open} onClose={handleClose} >
                <DialogTitle>Assign a candidate to a job</DialogTitle>
                <DialogContent style={{ width: isMobile ? "100%" : "600px", padding: "0 2rem", paddingTop: "2rem", paddingBottom: "6rem" }}>
                    <Autocomplete
                        options={Array.isArray(jobs) ? jobs : []}
                        getOptionLabel={(option) => option ? option?.dynamic_job_data?.['Create Job'].title : ''}
                        renderInput={(params) => (
                            <TextField 
                                {...params}
                                label="Select a Job title"
                                variant="outlined"
                                fullWidth
                                placeholder='Select a Job title...'
                            />
                        )}
                        value={selectedValue}
                        onChange={(event, newValue) => {
                            setSelectedValue(newValue);
                            handleChange({ target: { value: newValue ? newValue.id : -1 } });
                        }}
                        ListboxProps={{
                            style: {
                                maxHeight: '150px',
                                overflow: 'auto',
                            },
                        }}
                        isOptionEqualToValue={(option, value) => option.id === value?.id}
                        filterOptions={(options, { inputValue }) =>
                            options.filter(option =>
                                option?.dynamic_job_data?.['Create Job'].title?.toLowerCase().includes(inputValue.toLowerCase())
                            )
                        }
                        renderOption={(props, option) => (
                            <li {...props} key={option.id}>
                                {option?.dynamic_job_data?.['Create Job'].title}
                            </li>
                        )}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => {handleSubmit(); handleClose()}} variant="outlined">Add</Button>
                    <Button onClick={handleClose} variant="outlined">Close</Button>
                </DialogActions>
            </Dialog>
        </>
    )
}

export default AssignJobModel
