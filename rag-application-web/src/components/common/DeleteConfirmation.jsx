import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  Box,
  CircularProgress,
} from '@mui/material';
import { WarningAmber as WarningIcon } from '@mui/icons-material';

/**
 * Reusable delete confirmation dialog.
 *
 * Props:
 *  - open: boolean
 *  - onClose: () => void            (called on cancel / backdrop / escape)
 *  - onConfirm: () => void | Promise<void>  (called on confirm; can be async)
 *  - loading: boolean               (optional; shows spinner on confirm button)
 *  - title: string                  (default "Delete item?")
 *  - message: ReactNode | string    (default generic message)
 *  - itemName: string               (optional; displayed for context)
 *  - confirmLabel: string           (default "Delete")
 *  - cancelLabel: string            (default "Cancel")
 */
const DeleteConfirmation = ({
  open,
  onClose,
  onConfirm,
  loading = false,
  title = 'Delete item?',
  message,
  itemName,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
}) => {
  const handleConfirm = async () => {
    if (loading) return;
    await onConfirm?.();
  };

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          background: 'rgba(20, 20, 30, 0.95)',
          border: '1px solid rgba(255, 60, 90, 0.35)',
          borderRadius: 2,
          backdropFilter: 'blur(16px)',
          boxShadow: '0 0 40px rgba(255, 60, 90, 0.25)',
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          color: '#fff',
          fontWeight: 700,
        }}
      >
        <WarningIcon sx={{ color: '#ff5c8a' }} />
        {title}
      </DialogTitle>

      <DialogContent>
        {itemName && (
          <Box
            sx={{
              mb: 1.5,
              px: 1.5,
              py: 1,
              borderRadius: 1,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: 'rgba(255,255,255,0.85)',
              fontSize: '0.85rem',
              wordBreak: 'break-word',
            }}
          >
            {itemName}
          </Box>
        )}

        <DialogContentText sx={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.9rem' }}>
          {message || 'This action cannot be undone. Are you sure you want to continue?'}
        </DialogContentText>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          onClick={onClose}
          disabled={loading}
          sx={{
            color: 'rgba(255,255,255,0.7)',
            '&:hover': { background: 'rgba(255,255,255,0.08)' },
          }}
        >
          {cancelLabel}
        </Button>
        <Button
          onClick={handleConfirm}
          disabled={loading}
          variant="contained"
          startIcon={loading ? <CircularProgress size={16} sx={{ color: '#fff' }} /> : null}
          sx={{
            background: 'linear-gradient(45deg, #ff0088, #ff5c8a)',
            color: '#fff',
            fontWeight: 600,
            '&:hover': {
              background: 'linear-gradient(45deg, #ff0088, #ff5c8a)',
              boxShadow: '0 0 18px rgba(255, 60, 90, 0.5)',
            },
            '&.Mui-disabled': {
              background: 'rgba(255,255,255,0.1)',
              color: 'rgba(255,255,255,0.4)',
            },
          }}
        >
          {loading ? 'Deleting…' : confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteConfirmation;




{/* Delete confirmation dialog */}
{/* <DeleteConfirmation
open={!!deleteTarget}
onClose={() => (!deleting ? setDeleteTarget(null) : null)}
onConfirm={confirmDelete}
loading={deleting}
title="Delete document?"
itemName={deleteTarget?.name}
message="This will permanently remove the document and its embeddings from this agent. This action cannot be undone."
/> */}

