import React from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    Typography,
    IconButton,
    Box,
    Divider,
    Button,
    Stack,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { usePlanFeatureCreditsQuery } from "../../../redux/services/settings/BillingService";

const FeaturesDialog = ({ open, onClose, plan }) => {

    const { data } = usePlanFeatureCreditsQuery(plan?.id, {
        skip: !plan?.id
    })
    const featureValue = (item) => {
        let value;
        if (item.iscredit) {
            if (item.feature_code === "file_storage_per_organization") {
                if (item.credit_limit <= 1024) {
                    value = `${item.credit_limit} MB`
                } else {
                    value = `${item.credit_limit} GB`
                }
            } else {
                value = item.credit_limit
            }
        } else if (item.isdayli) {
            value = `${item.credit_limit}/Day`
        } else {
            value = item.iswithoutcredit
        }
        return value
    }
    const features = (data || []).map(item => (
        {
            name: item.feature_name,
            value: featureValue(item)
        }
    ))

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 4,
                    p: 1,
                    height: '70vh'
                },
            }}
        >
            {/* Header */}
            <DialogTitle
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontWeight: 600,
                }}
            >
                {plan?.name} – Features
                <IconButton onClick={onClose}>
                    <CloseIcon />
                </IconButton>
            </DialogTitle>

            {/* Content */}
            <DialogContent>
                {features.map((feature, index) => (
                    <Box key={index}>
                        <Stack
                            direction="row"
                            justifyContent="space-between"
                            alignItems="center"
                            py={1.5}
                        >
                            <Typography color="text.secondary">
                                {feature.name}
                            </Typography>

                            {typeof feature.value === "boolean" ? (
                                <CheckCircleIcon
                                    sx={{ color: "#22c55e" }}
                                />
                            ) : (
                                <Typography fontWeight={500}>
                                    {feature.value}
                                </Typography>
                            )}
                        </Stack>

                        {index !== features.length - 1 && <Divider />}
                    </Box>
                ))}

                {/* Footer Button */}
                <Box
                    display="flex"
                    justifyContent="flex-end"
                    mt={3}
                >
                    <Button
                        variant="outlined"
                        onClick={onClose}
                        sx={{
                            textTransform: "none",
                            borderRadius: 2,
                            px: 3,
                        }}
                    >
                        Close
                    </Button>
                </Box>
            </DialogContent>
        </Dialog>
    );
};

export default FeaturesDialog;