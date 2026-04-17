import React from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import { LoadingButton } from '@mui/lab';

const DegreeSettingModal = (props) => {
  // eslint-disable-next-line react/prop-types
  const { open, handleClose, addClickHandler, loadingBtn , onChangeHandle, textboxlabel, buttonlabel, value } = props;

  
  return (
  <>
      <Dialog
        open={open}
        fullWidth
        maxWidth="xs"
        onClose={handleClose}
        aria-labelledby="alertmodalCloseHandler-dialog-title"
        aria-describedby="alert-dialog-description"
        BackdropProps={{ style: { background: 'rgba(0, 0, 0, 0.5)' } }}
       >
        <div>
          <DialogTitle>{textboxlabel ?? 'Degree'}</DialogTitle>
          <DialogContent>
            <Box sx={{ flexGrow: 1 }}>
              <Grid container spacing={2} mt={1}>
                <Grid item xs={12}>
                  <TextField
                    id="Degrees"
                    label="Degree Name"
                    variant="outlined"
                    onChange={onChangeHandle}
                    name="name"
                    fullWidth      
                    value={value}            
                  />
                </Grid>
                <Grid item xs={12} justify="center">
                  <Box style={{display:"flex", justifyContent:'flex-end'}}>
                    <Button onClick={handleClose} autoFocus variant="outlined" style={{ marginRight: 5 }}>
                      Cancel
                    </Button>
                    <LoadingButton onClick={addClickHandler} variant="contained" loading={loadingBtn}>
                      {buttonlabel}
                    </LoadingButton>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          </DialogContent>
        </div>
      </Dialog>
    </>
  );
};

export default DegreeSettingModal;
;
