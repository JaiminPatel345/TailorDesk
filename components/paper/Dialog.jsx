import React from 'react';
import { Portal, Dialog as PaperDialog, Button } from 'react-native-paper';
import { useTranslation } from 'react-i18next';

export default function Dialog({
  visible,
  onDismiss,
  title,
  content,
  children,
  cancelText,
  confirmText,
  onConfirm,
  onCancel,
  hideActions = false,
}) {
  const { t } = useTranslation();

  return (
    <Portal>
      <PaperDialog visible={visible} onDismiss={onDismiss || onCancel}>
        {title && <PaperDialog.Title>{title}</PaperDialog.Title>}
        {(content || children) && (
          <PaperDialog.Content>
            {content || children}
          </PaperDialog.Content>
        )}
        {!hideActions && (
          <PaperDialog.Actions>
            {onCancel && (
              <Button onPress={onCancel}>
                {cancelText || t('cancel')}
              </Button>
            )}
            {onConfirm && (
              <Button onPress={onConfirm}>
                {confirmText || t('confirm')}
              </Button>
            )}
          </PaperDialog.Actions>
        )}
      </PaperDialog>
    </Portal>
  );
}
