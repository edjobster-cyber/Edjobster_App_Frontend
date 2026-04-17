import React from 'react';
// import CreateJobBoards from '../../../settings/job-boards/CreateJobBoards';
import { useDispatch, useSelector } from 'react-redux';
import JobBoards from '../../../settings/job-boards/JobBoards';
import { jobAction } from '../../../../redux/job/JobReducer';


const SelectJobBoards = () => {
  const dispatch = useDispatch();
  const job = useSelector((state) => state.job.job);
  const selectedPlatforms = job.selectedPlatforms || [];

  const handleSelectionChange = (platforms) => {
    dispatch(jobAction({ ...job, selectedPlatforms: platforms }));
  };
  return (
    <>
      <JobBoards onSelectionChange={handleSelectionChange} selectedPlatforms={selectedPlatforms} isCreateJob />
    </>
  );
};
export default SelectJobBoards;
