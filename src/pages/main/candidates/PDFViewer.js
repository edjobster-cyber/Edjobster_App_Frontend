import React, { useEffect, useState } from 'react';
import { Dialog, DialogTitle, DialogContent, IconButton, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { Worker, Viewer } from '@react-pdf-viewer/core';
import { defaultLayoutPlugin } from '@react-pdf-viewer/default-layout';
import '@react-pdf-viewer/core/lib/styles/index.css';
import '@react-pdf-viewer/default-layout/lib/styles/index.css';
import mammoth from 'mammoth';
import DOMPurify from 'dompurify';
import DocViewer from '@cyntler/react-doc-viewer';
import './DocumentViewer.css';

const DocumentViewer = ({ open, onClose, fileUrl, fileType }) => {
    const defaultLayoutPluginInstance = defaultLayoutPlugin();
    const [docxContent, setDocxContent] = useState('');
    const [error, setError] = useState(null);
    const [fileExists, setFileExists] = useState(true);
    const processedFileUrl = `${process.env.REACT_APP_API_BASE_URL}${fileUrl.replace(/^\//, '')}`

    useEffect(() => {
        setError(null);
        setFileExists(true);
        
        // Pre-check if file exists for PDF and other file types
        if (processedFileUrl && fileType) {
            fetch(processedFileUrl, { method: 'HEAD' })
                .then(response => {
                    if (response.status === 404) {
                        setFileExists(false);
                        setError('Document has been moved or deleted from location.');
                    }
                })
                .catch(() => {
                    // Network error or CORS - let the viewer try anyway
                });
        }
        
        if (processedFileUrl && (fileType === 'docx' || fileType === 'doc')) {
            fetch(processedFileUrl)
                .then(response => {
                    if (response.status === 404) {
                        throw new Error('NOT_FOUND');
                    }
                    return response.arrayBuffer();
                })
                .then(buffer => mammoth.convertToHtml({ arrayBuffer: buffer }))
                .then(result => {
                    const cleanHtml = DOMPurify.sanitize(result.value);
                    setDocxContent(cleanHtml);
                })
                .catch(err => {
                    if (err.message === 'NOT_FOUND') {
                        setError('Document has been moved or deleted from location.');
                    } else {
                        console.error('Error fetching or converting DOCX:', err);
                    }
                });
        }
    }, [processedFileUrl, fileType]);

    return (
        <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth style={{ marginTop: '75px'}}>
            <DialogTitle>
                Document Viewer
                <IconButton onClick={onClose} style={{ position: 'absolute', right: 8, top: 8 }}>
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            <DialogContent>
                <div style={{ height: '500px' }}>
                    {error && (
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                            <Typography color="error" variant="h6">
                                {error}
                            </Typography>
                        </div>
                    )}
                    {!error && fileExists && fileType === 'pdf' && (
                        <Worker workerUrl={`https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js`}>
                            <Viewer 
                                fileUrl={processedFileUrl} 
                                plugins={[defaultLayoutPluginInstance]}
                                renderError={(error) => {
                                    return (
                                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                                            <Typography color="error" variant="h6">
                                                Document has been moved or deleted from location.
                                            </Typography>
                                        </div>
                                    );
                                }}
                            />
                        </Worker>
                    )}
                    {['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'csv'].includes(fileType) && (
                        <DocViewer documents={[{ uri: processedFileUrl }]} />
                    )}
                    {!error && ['jpg', 'jpeg', 'png', 'gif'].includes(fileType) && (
                        <img 
                            src={processedFileUrl} 
                            alt="Document" 
                            style={{ maxWidth: '100%', maxHeight: '100%' }} 
                            onError={() => setError('Document has been moved or deleted from location.')}
                        />
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default DocumentViewer;
