import SmartToyRoundedIcon from '@mui/icons-material/SmartToyRounded'
import {
  Button,
  CircularProgress,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import { useFeedback } from '../../components/ui/Feedback.tsx'
import { PageContainer, SectionCard, Surface } from '../../components/ui/Surface.tsx'
import { useT } from '../../i18n/index.ts'
import { errorText } from '../../lib/http.ts'
import type { AiProvider, MerchantAiSettings } from '../../types.ts'
import { useGetAiQuery, useIndexAiMutation, useUpdateAiMutation } from './api.ts'

const DEFAULT_MODELS: Record<AiProvider, string> = {
  openai: 'gpt-4o-mini',
  anthropic: 'claude-sonnet-5-6',
}

const DEFAULT_VOICE_MODELS: Record<AiProvider, string> = {
  openai: 'gpt-4o-mini',
  anthropic: 'claude-haiku-5-5',
}

export default function AiPage() {
  const { t } = useT()
  const { toast } = useFeedback()
  const { data, isFetching, error } = useGetAiQuery()
  const [updateAi] = useUpdateAiMutation()
  const [indexAi] = useIndexAiMutation()
  const [enabled, setEnabled] = useState(false)
  const [provider, setProvider] = useState<AiProvider>('openai')
  const [model, setModel] = useState(DEFAULT_MODELS.openai)
  const [voiceModel, setVoiceModel] = useState(DEFAULT_VOICE_MODELS.openai)
  const [apiKey, setApiKey] = useState('')
  const [instructions, setInstructions] = useState('')
  const [saving, setSaving] = useState(false)
  const [indexing, setIndexing] = useState(false)

  const title = t('merchant.ai.title')

  useEffect(() => {
    document.title = title
  }, [title])

  useEffect(() => {
    if (error) toast(errorText(error, t('app.common.error')), 'error')
  }, [error, t, toast])

  useEffect(() => {
    if (!data) return
    applySettings(data)
  }, [data])

  const applySettings = (settings: MerchantAiSettings) => {
    setEnabled(settings.enabled)
    setProvider(settings.provider)
    setModel(settings.model)
    setVoiceModel(settings.voice_model || DEFAULT_VOICE_MODELS[settings.provider])
    setInstructions(settings.instructions || '')
    setApiKey('')
  }

  const submit = async () => {
    setSaving(true)
    try {
      const saved = await updateAi({
        enabled,
        provider,
        model: model.trim(),
        voice_model: voiceModel.trim(),
        instructions: instructions.trim() || null,
        ...(apiKey.trim() ? { api_key: apiKey.trim() } : {}),
      }).unwrap()
      applySettings(saved)
      toast(t('app.common.saved'), 'success')
    } catch (err) {
      toast(errorText(err, t('app.common.error')), 'error')
    } finally {
      setSaving(false)
    }
  }

  const reindex = async () => {
    setIndexing(true)
    try {
      const saved = await updateAi({
        enabled,
        provider,
        model: model.trim(),
        voice_model: voiceModel.trim(),
        instructions: instructions.trim() || null,
        ...(apiKey.trim() ? { api_key: apiKey.trim() } : {}),
      }).unwrap()
      applySettings(saved)
      const result = await indexAi().unwrap()
      applySettings(result.settings)
      toast(t('merchant.ai.indexed', { indexed: result.indexed, products: result.products }), 'success')
    } catch (err) {
      toast(errorText(err, t('app.common.error')), 'error')
    } finally {
      setIndexing(false)
    }
  }

  return (
    <PageContainer>
      <Stack spacing={2}>
        <Typography variant="h5" sx={{ fontWeight: 800 }}>
          {title}
        </Typography>
        <SectionCard
          title={t('merchant.ai.consultant')}
          subtitle={t('merchant.ai.lead')}
          icon={<SmartToyRoundedIcon />}
        />
        <Surface sx={{ p: { xs: 2, sm: 3 } }}>
          {isFetching && !data ? (
            <CircularProgress />
          ) : (
            <Stack spacing={2.5} maxWidth={560}>
              <FormControlLabel
                control={<Switch checked={enabled} onChange={(event) => setEnabled(event.target.checked)} />}
                label={t('merchant.ai.enabled')}
              />
              <FormControl>
                <InputLabel id="ai-provider-label">{t('merchant.ai.provider')}</InputLabel>
                <Select
                  labelId="ai-provider-label"
                  label={t('merchant.ai.provider')}
                  value={provider}
                  onChange={(event) => {
                    const next = event.target.value as AiProvider
                    setProvider(next)
                    setModel(DEFAULT_MODELS[next])
                    setVoiceModel(DEFAULT_VOICE_MODELS[next])
                  }}
                >
                  <MenuItem value="openai">{t('merchant.ai.providers.openai')}</MenuItem>
                  <MenuItem value="anthropic">{t('merchant.ai.providers.anthropic')}</MenuItem>
                </Select>
              </FormControl>
              <TextField
                label={t('merchant.ai.model')}
                value={model}
                onChange={(event) => setModel(event.target.value)}
                helperText={t('merchant.ai.model_hint')}
              />
              <TextField
                label={t('merchant.ai.voice_model')}
                value={voiceModel}
                onChange={(event) => setVoiceModel(event.target.value)}
                helperText={t('merchant.ai.voice_model_hint')}
              />
              <TextField
                label={t('merchant.ai.api_key')}
                type="password"
                value={apiKey}
                onChange={(event) => setApiKey(event.target.value)}
                helperText={data?.api_key_set ? t('merchant.ai.api_key_set') : t('merchant.ai.api_key_hint')}
              />
              <TextField
                label={t('merchant.ai.instructions')}
                value={instructions}
                onChange={(event) => setInstructions(event.target.value)}
                multiline
                minRows={4}
                helperText={t('merchant.ai.instructions_hint')}
              />
              <Typography color="text.secondary">
                {t('merchant.ai.index_status', {
                  indexed: data?.indexed_count ?? 0,
                  products: data?.products_count ?? 0,
                })}
              </Typography>
              <Typography color="text.secondary">{t('merchant.ai.reindex_hint')}</Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <Button variant="contained" onClick={() => void submit()} disabled={saving}>
                  {saving ? <CircularProgress size={22} color="inherit" /> : t('merchant.actions.save')}
                </Button>
                <Button variant="outlined" onClick={() => void reindex()} disabled={saving || indexing}>
                  {indexing ? <CircularProgress size={22} /> : t('merchant.ai.reindex')}
                </Button>
              </Stack>
            </Stack>
          )}
        </Surface>
      </Stack>
    </PageContainer>
  )
}
