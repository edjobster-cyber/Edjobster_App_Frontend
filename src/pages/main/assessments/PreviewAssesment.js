import React, { useState } from 'react';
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
import { LoadingButton } from '@mui/lab';
import Typography from '@mui/material/Typography';
import { MenuItem, Select } from '@mui/material';

const PreviewAssesment = (props) => {
  // eslint-disable-next-line react/prop-types
  const {
    open,
    handleclose,
    textboxlabel,
    addclickhandler,
    loadingbtn,
    selectedAssesmentCategory,
    assesmentName,
    questions,
  } = props;
  const modalPriviewCloseHandler = () => {
    handleclose(true);
  };

  return (
    <>
      <Dialog
        open={open}
        fullWidth
        maxWidth="lg"
        onClose={() => {
          handleclose(false);
        }}
        aria-labelledby="alertmodalCloseHandler-dialog-title"
        aria-describedby="alert-dialog-description"
        BackdropProps={{ style: { background: 'rgba(0, 0, 0, 0.5)' } }}
      >
        <div>
          <DialogTitle style={{ textAlign: 'center', display: 'flex', justifyContent: 'center' }}>Preview</DialogTitle>
          <DialogContent overflow="scroll">
            <Box sx={{ flexGrow: 1 }}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Typography gutterBottom>Category:{selectedAssesmentCategory}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography gutterBottom style={{ fontSize: '20px', fontWeight: '700' }}>
                    {assesmentName}
                  </Typography>
                </Grid>
              </Grid>
              {questions.map((question, index) => {
                return (
                  <div>
                    <Grid display={'flex'} flexDirection="row" style={{marginBottom:"20px"}}>
                      <Grid item xs={12}>
                        <Typography gutterBottom>
                          {index + 1}. {question.question}
                        </Typography>
                        {
                          {
                            R: (
                              <div style={{ display: 'flex' }}>
                                {question.options?.map((opt) => {
                                  return (
                                    <Typography gutterBottom style={{ marginLeft: '30px' }}>
                                      <input type="radio" name={question.question} />
                                      {opt}
                                    </Typography>
                                  );
                                })}
                              </div>
                            ),
                            C: (
                              <>
                                <div style={{ display: 'flex' }}>
                                  {question.options?.map((opt) => {
                                    return (
                                      <>
                                        <input type="checkbox" name="option" style={{ marginLeft: '30px' }} />
                                        {opt}
                                      </>
                                    );
                                  })}
                                </div>
                              </>
                            ),
                            T: <TextField fullWidth label="Type your answer" variant="outlined" />,
                            S: (
                              <>
                                <select
                                  // labelId="demo-simple-select-standard-label"
                                  id="demo-simple-select-standard"
                                  style={{ width: '250px', height: '40px', marginLeft: '30px' }}
                                >
                                  <option value="" selected>
                                    Select one from below
                                  </option>
                                  {question.options?.map((opt) => {
                                    return <option>{opt}</option>;
                                  })}
                                </select>
                              </>
                            ),
                          }[question.type]
                        }
                      </Grid>
                    </Grid>
                  </div>
                );
              })}
            </Box>
          </DialogContent>
          <DialogActions style={{ position: 'static' }}>
            <Box>
              <LoadingButton onClick={() => modalPriviewCloseHandler()} variant="contained">
                ok
              </LoadingButton>
            </Box>
          </DialogActions>
        </div>
      </Dialog>
    </>
  );
};

export default PreviewAssesment;