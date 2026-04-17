import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useState, useEffect } from 'react';

const DataTableOptionsModule = () => {
    const theme = useTheme();
    const [windowDimensions, setWindowDimensions] = useState({
        height: window.innerHeight,
        width: window.innerWidth
    });

    // Responsive breakpoints
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));
    const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
    const isLargeDesktop = useMediaQuery(theme.breakpoints.up('lg'));

    useEffect(() => {
        const handleResize = () => {
            setWindowDimensions({
                height: window.innerHeight,
                width: window.innerWidth
            });
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    if (isMobile) {
        return {
            tableBodyHeight: `${windowDimensions.height - 300}px`,
            rowsPerPage: 5,
            rowsPerPageOptions: [5, 10, 15],
            responsive: 'vertical',
            filterType: 'checkbox',
            viewColumns: true,
            download: true,
            print: true,
        };
    }

    if (isTablet) {
        return {
            tableBodyHeight: `${windowDimensions.height - 350}px`,
            rowsPerPage: 8,
            rowsPerPageOptions: [8, 15, 25],
            responsive: 'standard',
            filterType: 'dropdown',
            viewColumns: true,
            download: true,
            print: true,
        };
    }

    if (isDesktop) {
        return {
            tableBodyHeight: `${windowDimensions.height - 300}px`,
            rowsPerPage: 10,
            rowsPerPageOptions: [10, 20, 30],
            responsive: 'standard',
            filterType: 'dropdown',
            viewColumns: true,
            download: true,
            print: true,
        };
    }


    if (isLargeDesktop) {
        return {
            tableBodyHeight: `${windowDimensions.height - 420}px`,
            rowsPerPage: 15,
            rowsPerPageOptions: [15, 25, 40],
            responsive: 'standard',
            filterType: 'dropdown',
            viewColumns: true,
            download: true,
            print: true,
        };
    }
    
    // Extra large desktop (default case)
    return {
        tableBodyHeight: `${windowDimensions.height - 500}px`,
        rowsPerPage: 20,
        rowsPerPageOptions: [20, 30, 50],
        responsive: 'standard',
        filterType: 'dropdown',
        viewColumns: true,
        download: true,
        print: true,
    };
};



export default DataTableOptionsModule;