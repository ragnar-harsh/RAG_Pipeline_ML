import React from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button, CircularProgress,
} from '@mui/material';

export const ConfirmDialog = ({
  open, title, message, confirmText = 'Confirm', confirmColor = 'primary',
  onCancel, onConfirm, loading,
}) => (
  <Dialog
    open={open}
    onClose={loading ? undefined : onCancel}
    PaperProps={{
      sx: {
        background: 'rgba(15,15,22,0.96)',
        backdropFilter: 'blur(24px)',
        border: '1px solid rgba(255,0,229,0.3)',
        boxShadow: '0 0 40px rgba(255,0,229,0.25)',
        borderRadius: 3,
      },
    }}
  >
    <DialogTitle sx={{ color: '#e0f7fa' }}>{title}</DialogTitle>
    <DialogContent>
      <DialogContentText sx={{ color: 'rgba(255,255,255,0.65)' }}>{message}</DialogContentText>
    </DialogContent>
    <DialogActions>
      <Button onClick={onCancel} disabled={loading} sx={{ color: 'rgba(255,255,255,0.6)' }}>
        Cancel
      </Button>
      <Button
        onClick={onConfirm}
        disabled={loading}
        variant="contained"
        color={confirmColor}
        sx={{ fontWeight: 700 }}
      >
        {loading ? <CircularProgress size={18} /> : confirmText}
      </Button>
    </DialogActions>
  </Dialog>
);