import { Box, Button, Stack, Typography } from '@mui/material'
import React, { FormEvent, ReactNode, useId } from 'react'

import { useExtendI18n, useI18n } from 'twake-i18n'

import { useBreakpoints } from '../../hooks/useBreakpoints.js'
import FixedActionsDialog from '../Dialogs/FixedActionsDialog.js'
import WidgetPreview from './WidgetPreview.js'
import { locales } from './locales/index.js'

export interface WidgetManageDialogProps {
  /** "Manage widget" by default */
  title?: ReactNode
  /**
   * Fields of the dialog. They are rendered in a form: Enter saves, and the
   * browser checks attributes such as `required` first
   */
  children: ReactNode
  /**
   * A `Widget` showing the settings being edited, displayed at scale and out of
   * reach. Give it the same state as the fields and it follows them. The dialog
   * has no preview without it
   */
  preview?: ReactNode
  saveDisabled?: boolean
  onClose: () => void
  /** Called when the form is submitted. The app saves its state and closes the dialog */
  onSave: () => void
}

/** Frame of the dialog that manages a widget, open as long as it is rendered. The app owns the fields and their state */
const WidgetManageDialog = ({
  title,
  children,
  preview,
  saveDisabled,
  onClose,
  onSave
}: WidgetManageDialogProps): React.ReactElement => {
  useExtendI18n(locales)
  const { t } = useI18n()
  const { isMobile } = useBreakpoints()
  const formId = useId()

  const handleSubmit = (event: FormEvent): void => {
    event.preventDefault()
    // React events go through portals, up to a form the dialog is rendered in
    event.stopPropagation()
    if (!saveDisabled) onSave()
  }

  return (
    <FixedActionsDialog
      open
      size="large"
      onClose={onClose}
      title={title ?? t('WidgetManageDialog.title')}
      content={
        <Stack direction={isMobile ? 'column' : 'row'} spacing={3}>
          <Stack
            component="form"
            id={formId}
            spacing={2}
            sx={{ flex: 1, minWidth: 0 }}
            onSubmit={handleSubmit}
          >
            {children}
          </Stack>
          {preview && (
            <Box
              sx={{
                boxSizing: 'border-box',
                width: isMobile ? '100%' : 272,
                flexShrink: 0,
                padding: 2,
                borderRadius: '12px',
                backgroundColor: 'action.hover'
              }}
            >
              <Typography variant="h5" className="u-mb-1">
                {t('WidgetManageDialog.preview')}
              </Typography>
              <WidgetPreview>{preview}</WidgetPreview>
            </Box>
          )}
        </Stack>
      }
      actions={
        <>
          <Button variant="outlined" onClick={onClose}>
            {t('WidgetManageDialog.cancel')}
          </Button>
          <Button
            type="submit"
            form={formId}
            variant="contained"
            disabled={saveDisabled}
          >
            {t('WidgetManageDialog.save')}
          </Button>
        </>
      }
    />
  )
}

export default WidgetManageDialog
