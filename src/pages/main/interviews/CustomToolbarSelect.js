import React from 'react';
import { IconButton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

const CustomToolbarSelect = ({ selectedRows, displayData, setSelectedRows, onDelete }) => {
  const handleDelete = () => {
    const idsToDelete = selectedRows.data.map(row => displayData[row.index].data[0]);
    onDelete(idsToDelete);
    setSelectedRows([]);
  };

  return (
    <div>
      <IconButton onClick={handleDelete}>
        <DeleteIcon />
      </IconButton>
    </div>
  );
};

export default CustomToolbarSelect;