import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Box, Typography, TextField, Chip, Paper, Button } from '@mui/material';
import { Edit as EditIcon } from '@mui/icons-material';

const SearchContextPanel = ({ prompt, keywords, onEditPrompt, onUpdateKeywords }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedPrompt, setEditedPrompt] = useState(prompt);

  const handleSave = () => {
    onEditPrompt(editedPrompt);
    setIsEditing(false);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="subtitle1" fontWeight="bold">
          Your Search
        </Typography>
        <Button 
          size="small" 
          startIcon={<EditIcon fontSize="small" />}
          onClick={() => setIsEditing(!isEditing)}
        >
          {isEditing ? 'Cancel' : 'Edit'}
        </Button>
      </Box>

      {isEditing ? (
        <Box sx={{ mb: 3 }}>
          <TextField
            fullWidth
            multiline
            rows={3}
            value={editedPrompt}
            onChange={(e) => setEditedPrompt(e.target.value)}
            variant="outlined"
            sx={{ mb: 2 }}
          />
          <Button 
            variant="contained" 
            color="primary" 
            onClick={handleSave}
            fullWidth
          >
            Save Changes
          </Button>
        </Box>
      ) : (
        <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: 'background.paper' }}>
          <Typography variant="body2">{prompt}</Typography>
        </Paper>
      )}

      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
        AI-Extracted Keywords
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        These keywords were extracted to improve your search. Toggle any to refine results.
      </Typography>
      
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
        {Object.entries(keywords).map(([category, values]) => (
          <React.Fragment key={category}>
            {values.map((value, index) => (
              <Chip
                key={`${category}-${index}`}
                label={value}
                variant="outlined"
                onDelete={() => {
                  const updated = { ...keywords };
                  updated[category] = values.filter((_, i) => i !== index);
                  if (updated[category].length === 0) {
                    delete updated[category];
                  }
                  onUpdateKeywords(updated);
                }}
                sx={{ 
                  m: 0.5, 
                  '& .MuiChip-deleteIcon': {
                    color: 'text.secondary',
                    '&:hover': {
                      color: 'error.main'
                    }
                  }
                }}
              />
            ))}
          </React.Fragment>
        ))}
      </Box>

      <Paper 
        variant="outlined" 
        sx={{ 
          p: 2, 
          bgcolor: 'background.default',
          borderColor: 'divider'
        }}
      >
        <Typography variant="subtitle2" gutterBottom>
          Search Coverage
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          Your search includes both active and passive candidates across multiple platforms.
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Last updated: Just now
        </Typography>
      </Paper>
    </Box>
  );
};

SearchContextPanel.propTypes = {
  prompt: PropTypes.string,
  keywords: PropTypes.arrayOf(PropTypes.string),
  onEditPrompt: PropTypes.func,
  onUpdateKeywords: PropTypes.func
};

SearchContextPanel.defaultProps = {
  prompt: '',
  keywords: [],
  onEditPrompt: () => {},
  onUpdateKeywords: () => {}
};

export default SearchContextPanel;
