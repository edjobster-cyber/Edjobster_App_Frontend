import React, { useState, useEffect } from 'react';
import { 
    Box, 
    Button, 
    Typography, 
    Paper, 
    IconButton,
    Chip,
    Alert
} from '@mui/material';
import { styled } from '@mui/material/styles';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import DeleteIcon from '@mui/icons-material/Delete';

const DropzoneArea = styled(Paper)(({ theme, isDragActive }) => ({
    border: `2px dashed ${isDragActive ? theme.palette.primary.main : theme.palette.grey[300]}`,
    borderRadius: theme.shape.borderRadius,
    padding: theme.spacing(3),
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'border-color 0.3s ease',
    backgroundColor: isDragActive ? `${theme.palette.primary.light}10` : theme.palette.grey[50],
    '&:hover': {
        borderColor: theme.palette.primary.main,
        backgroundColor: `${theme.palette.primary.light}10`,
    },
}));

const HiddenInput = styled('input')({
    display: 'none',
});

const FileUploadComponent = ({ onUpload, uploadedFileName, uploaded, compact = false }) => {
    const [isDragActive, setIsDragActive] = useState(false);
    const [uploadError, setUploadError] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);

    useEffect(() => {
        if (uploaded && uploadedFileName) {
            setSelectedFile({ name: uploadedFileName });
        }
    }, [uploaded, uploadedFileName]);

    const handleFileSelect = (file) => {
        if (file) {
            // Validate file size (limit to 10MB)
            if (file.size > 10 * 1024 * 1024) {
                setUploadError('File size should be less than 10MB');
                return;
            }

            // Validate file type
            const allowedTypes = [
                'image/jpeg', 'image/png', 'image/gif', 'image/webp',
                'application/pdf', 'application/msword', 
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                'application/vnd.ms-excel',
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'text/plain', 'audio/*', 'video/*'
            ];

            const isValidType = allowedTypes.some(type => 
                type.endsWith('/*') ? file.type.startsWith(type.slice(0, -2)) : file.type === type
            );

            if (!isValidType) {
                setUploadError('Please upload a valid file type (Images, PDF, Documents, Audio, Video)');
                return;
            }

            setUploadError('');
            setSelectedFile(file);
            onUpload(file);
        }
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDragIn = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(true);
    };

    const handleDragOut = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(false);
        
        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
            handleFileSelect(files[0]);
        }
    };

    const handleFileInput = (e) => {
        const file = e.target.files[0];
        if (file) {
            handleFileSelect(file);
        }
    };

    const handleRemoveFile = () => {
        setSelectedFile(null);
        setUploadError('');
        // Reset the file input
        const input = document.getElementById('file-upload-input');
        if (input) {
            input.value = '';
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / (k ** i)).toFixed(2))} ${sizes[i]}`;
    };

    if (compact) {
        return (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Button
                    variant="outlined"
                    size="small"
                    startIcon={<AttachFileIcon />}
                    onClick={() => document.getElementById('file-upload-input').click()}
                >
                    {selectedFile ? 'Change File' : 'Choose File'}
                </Button>
                {selectedFile && (
                    <Chip
                        label={selectedFile.name}
                        onDelete={handleRemoveFile}
                        size="small"
                        variant="outlined"
                    />
                )}
                <HiddenInput
                    id="file-upload-input"
                    type="file"
                    onChange={handleFileInput}
                    accept="image/*,audio/*,video/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/plain"
                />
                {uploadError && (
                    <Alert severity="error" sx={{ mt: 1 }}>
                        {uploadError}
                    </Alert>
                )}
            </Box>
        );
    }

    return (
        <Box>
            {!selectedFile ? (
                <DropzoneArea
                    isDragActive={isDragActive}
                    onDragEnter={handleDragIn}
                    onDragLeave={handleDragOut}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => document.getElementById('file-upload-input').click()}
                >
                    <CloudUploadIcon sx={{ fontSize: 48, color: 'grey.400', mb: 2 }} />
                    <Typography variant="h6" gutterBottom>
                        Drop files here or click to upload
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Supports: Images, PDF, Documents, Audio, Video (Max 10MB)
                    </Typography>
                    <Button
                        variant="contained"
                        startIcon={<AttachFileIcon />}
                        sx={{ mt: 2 }}
                        component="span"
                    >
                        Choose File
                    </Button>
                </DropzoneArea>
            ) : (
                <Box sx={{ p: 2, border: 1, borderColor: 'grey.300', borderRadius: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <AttachFileIcon color="primary" />
                            <Box>
                                <Typography variant="body1" fontWeight="medium">
                                    {selectedFile.name}
                                </Typography>
                                {selectedFile.size && (
                                    <Typography variant="body2" color="text.secondary">
                                        {formatFileSize(selectedFile.size)}
                                    </Typography>
                                )}
                            </Box>
                        </Box>
                        <IconButton onClick={handleRemoveFile} color="error" size="small">
                            <DeleteIcon />
                        </IconButton>
                    </Box>
                    <Button
                        variant="outlined"
                        size="small"
                        startIcon={<CloudUploadIcon />}
                        onClick={() => document.getElementById('file-upload-input').click()}
                        sx={{ mt: 2 }}
                    >
                        Change File
                    </Button>
                </Box>
            )}

            <HiddenInput
                id="file-upload-input"
                type="file"
                onChange={handleFileInput}
                accept="image/*,audio/*,video/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/plain"
            />

            {uploadError && (
                <Alert severity="error" sx={{ mt: 2 }}>
                    {uploadError}
                </Alert>
            )}
        </Box>
    );
};

export default FileUploadComponent;