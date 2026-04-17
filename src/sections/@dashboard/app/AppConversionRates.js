import PropTypes from 'prop-types';
import merge from 'lodash/merge';
import ReactApexChart from 'react-apexcharts';
// @mui
import { Box, CardHeader, Typography } from '@mui/material';
// utils
import { fNumber } from '../../../utils/formatNumber';
// components
import { BaseOptionChart } from '../../../components/chart';

// ----------------------------------------------------------------------

AppConversionRates.propTypes = {
  title: PropTypes.string,
  subheader: PropTypes.string,
  chartData: PropTypes.array.isRequired,
};

export default function AppConversionRates({ title, subheader, chartData }) {
  const chartLabels = chartData.map((i) => i.label);

  const chartSeries = chartData.map((i) => i.value);

  const chartOptions = merge(BaseOptionChart(), {
    colors: ['#3B82F6'],
    dataLabels: { enabled: false },
    tooltip: {
      marker: { show: false },
      y: {
        formatter: (seriesName) => fNumber(seriesName),
        title: {
          formatter: () => '',
        },
      },
    },
    plotOptions: {
      bar: { horizontal: false, columnWidth: '35%', borderRadius: 6, borderRadiusApplication: 'end' },
    },
    grid: {
      strokeDashArray: 4,
    },
    xaxis: {
      categories: chartLabels,
    },
    yaxis: {
      min: 0,
      tickAmount: 6,
      labels: {
        formatter: (value) => fNumber(value),
      },
    },
  });  

  if (!chartData || chartData.length === 0 || chartData.every(item => item.value === 0)) {
    return (
      <Box sx={{ p: 3, textAlign: 'center', height: 400, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <Typography variant="h6" color="textSecondary">
          No records available
        </Typography>
        {/* <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
          There are no conversion rates to display at the moment.
        </Typography> */}
      </Box>
    );
  }

  return (
    <>
      <CardHeader title={title} subheader={subheader} />
      <Box sx={{ mx: 3 }} dir="ltr">
        <p style={{ marginLeft: "0px", marginTop: 4, color: "#6b7280", fontSize: 13 }}>Conversion rates through hiring stages</p>
        <ReactApexChart type="bar" series={[{ data: chartSeries }]} options={chartOptions} height={364} />
      </Box>
    </>
  );
}
