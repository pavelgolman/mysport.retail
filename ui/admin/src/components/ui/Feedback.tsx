import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Slide,
  Snackbar,
  TextField,
} from '@mui/material'
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useT } from '../../i18n/index.ts'

type Severity = 'success' | 'error' | 'info' | 'warning'

type Toast = { id: number; message: string; severity: Severity }

type ConfirmOptions = {
  title?: string
  message?: ReactNode
  confirmText?: string
  cancelText?: string
  danger?: boolean
}

type PromptOptions = {
  title?: string
  message?: ReactNode
  label?: string
  initialValue?: string
  required?: boolean
  multiline?: boolean
  type?: 'text' | 'number'
  confirmText?: string
  cancelText?: string
}

type AlertOptions = {
  title?: string
  message: ReactNode
  okText?: string
}

type DialogState =
  | { kind: 'confirm'; options: ConfirmOptions; resolve: (value: boolean) => void }
  | { kind: 'prompt'; options: PromptOptions; resolve: (value: string | null) => void }
  | { kind: 'alert'; options: AlertOptions; resolve: () => void }

type FeedbackValue = {
  toast: (message: string, severity?: Severity) => void
  confirm: (options: ConfirmOptions) => Promise<boolean>
  prompt: (options: PromptOptions) => Promise<string | null>
  alert: (options: AlertOptions | string) => Promise<void>
}

const FeedbackContext = createContext<FeedbackValue | null>(null)

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const { t } = useT()
  const [toasts, setToasts] = useState<Toast[]>([])
  const [dialog, setDialog] = useState<DialogState | null>(null)
  const [promptValue, setPromptValue] = useState('')
  const idRef = useRef(0)

  const toast = useCallback((message: string, severity: Severity = 'success') => {
    idRef.current += 1
    const id = idRef.current
    setToasts((list) => [...list.slice(-2), { id, message, severity }])
  }, [])

  const confirm = useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) => setDialog({ kind: 'confirm', options, resolve })),
    [],
  )

  const prompt = useCallback(
    (options: PromptOptions) =>
      new Promise<string | null>((resolve) => {
        setPromptValue(options.initialValue ?? '')
        setDialog({ kind: 'prompt', options, resolve })
      }),
    [],
  )

  const alert = useCallback(
    (options: AlertOptions | string) =>
      new Promise<void>((resolve) =>
        setDialog({
          kind: 'alert',
          options: typeof options === 'string' ? { message: options } : options,
          resolve,
        }),
      ),
    [],
  )

  const close = (result: unknown) => {
    if (!dialog) {
      return
    }
    if (dialog.kind === 'confirm') {
      dialog.resolve(Boolean(result))
    } else if (dialog.kind === 'prompt') {
      dialog.resolve(result === null ? null : String(result))
    } else {
      dialog.resolve()
    }
    setDialog(null)
  }

  const value = useMemo(() => ({ toast, confirm, prompt, alert }), [toast, confirm, prompt, alert])
  const cancelLabel = t('admin.actions.cancel')
  const confirmLabel = t('admin.actions.confirm')

  return (
    <FeedbackContext.Provider value={value}>
      {children}

      <Dialog
        open={dialog?.kind === 'confirm'}
        onClose={() => close(false)}
        maxWidth="xs"
        fullWidth
      >
        {dialog?.kind === 'confirm' && (
          <>
            <DialogTitle>{dialog.options.title ?? confirmLabel}</DialogTitle>
            {dialog.options.message && (
              <DialogContent>
                <DialogContentText component="div" sx={{ whiteSpace: 'pre-line' }}>
                  {dialog.options.message}
                </DialogContentText>
              </DialogContent>
            )}
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
              <Button color="inherit" onClick={() => close(false)}>
                {dialog.options.cancelText ?? cancelLabel}
              </Button>
              <Button
                variant="contained"
                color={dialog.options.danger ? 'error' : 'primary'}
                onClick={() => close(true)}
                autoFocus
              >
                {dialog.options.confirmText ?? confirmLabel}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      <Dialog
        open={dialog?.kind === 'prompt'}
        onClose={() => close(null)}
        maxWidth="sm"
        fullWidth
      >
        {dialog?.kind === 'prompt' && (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              if (dialog.options.required && !promptValue.trim()) {
                return
              }
              close(promptValue)
            }}
          >
            {dialog.options.title && <DialogTitle>{dialog.options.title}</DialogTitle>}
            <DialogContent>
              {dialog.options.message && (
                <DialogContentText component="div" sx={{ mb: 2, whiteSpace: 'pre-line' }}>
                  {dialog.options.message}
                </DialogContentText>
              )}
              <TextField
                autoFocus
                fullWidth
                margin="dense"
                label={dialog.options.label}
                value={promptValue}
                type={dialog.options.type ?? 'text'}
                multiline={dialog.options.multiline}
                minRows={dialog.options.multiline ? 3 : undefined}
                onChange={(event) => setPromptValue(event.target.value)}
              />
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
              <Button color="inherit" onClick={() => close(null)}>
                {dialog.options.cancelText ?? cancelLabel}
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={dialog.options.required && !promptValue.trim()}
              >
                {dialog.options.confirmText ?? confirmLabel}
              </Button>
            </DialogActions>
          </form>
        )}
      </Dialog>

      <Dialog open={dialog?.kind === 'alert'} onClose={() => close(null)} maxWidth="xs" fullWidth>
        {dialog?.kind === 'alert' && (
          <>
            {dialog.options.title && <DialogTitle>{dialog.options.title}</DialogTitle>}
            <DialogContent>
              <DialogContentText component="div" sx={{ whiteSpace: 'pre-line', pt: dialog.options.title ? 0 : 1 }}>
                {dialog.options.message}
              </DialogContentText>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
              <Button variant="contained" onClick={() => close(null)} autoFocus>
                {dialog.options.okText ?? 'OK'}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {toasts.map((item, index) => (
        <Snackbar
          key={item.id}
          open
          autoHideDuration={item.severity === 'error' ? 6000 : 3500}
          onClose={(_, reason) => {
            if (reason !== 'clickaway') {
              setToasts((list) => list.filter((x) => x.id !== item.id))
            }
          }}
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
          slots={{ transition: Slide }}
          slotProps={{ transition: { direction: 'left' } as object }}
          sx={{ mt: index * 7.5 }}
        >
          <Alert
            variant="filled"
            severity={item.severity}
            onClose={() => setToasts((list) => list.filter((x) => x.id !== item.id))}
            sx={{ borderRadius: 3, boxShadow: '0 16px 32px -12px rgba(15,23,42,0.4)', minWidth: 280 }}
          >
            {item.message}
          </Alert>
        </Snackbar>
      ))}
    </FeedbackContext.Provider>
  )
}

export function useFeedback() {
  const ctx = useContext(FeedbackContext)
  if (!ctx) {
    throw new Error('useFeedback must be used within FeedbackProvider')
  }
  return ctx
}
