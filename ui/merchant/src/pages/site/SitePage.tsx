import LanguageRoundedIcon from '@mui/icons-material/LanguageRounded'
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Button,
  CircularProgress,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material'
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded'
import { useEffect, useMemo, useState } from 'react'
import { useFeedback } from '../../components/ui/Feedback.tsx'
import { PageContainer, SectionCard, Surface } from '../../components/ui/Surface.tsx'
import { useT } from '../../i18n/index.ts'
import { errorText } from '../../lib/http.ts'
import type { SiteContent } from '../../types.ts'
import { useGetSiteQuery, useUpdateSiteMutation } from './api.ts'

const SECTION_ORDER = [
  'seo',
  'brand',
  'nav',
  'phone',
  'hero',
  'ticker',
  'about',
  'features',
  'catalog',
  'order',
  'delivery',
  'faq',
  'contacts',
  'footer',
  'stubs',
] as const

const STORE_CONTACT_FIELDS = new Set([
  'phone.display',
  'phone.tel',
  'contacts.address',
  'contacts.hours',
  'contacts.maps_url',
  'contacts.maps_embed',
  'footer.address',
])

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function cloneContent(content: SiteContent): SiteContent {
  return JSON.parse(JSON.stringify(content)) as SiteContent
}

function setAtPath(source: unknown, path: Array<string | number>, value: unknown): unknown {
  if (!path.length) return value
  const [head, ...rest] = path
  if (Array.isArray(source)) {
    const next = [...source]
    next[Number(head)] = setAtPath(next[Number(head)], rest, value)
    return next
  }
  const current = isPlainObject(source) ? source : {}
  return {
    ...current,
    [String(head)]: setAtPath(current[String(head)], rest, value),
  }
}

function fieldLabel(t: (key: string) => string, key: string): string {
  const labeled = t(`merchant.site.fields.${key}`)
  return labeled === `merchant.site.fields.${key}` ? key : labeled
}

function ContentFields({
  value,
  path,
  onChange,
}: {
  value: unknown
  path: Array<string | number>
  onChange: (path: Array<string | number>, value: unknown) => void
}) {
  const { t } = useT()

  if (typeof value === 'string') {
    if (STORE_CONTACT_FIELDS.has(path.join('.'))) return null
    const key = String(path[path.length - 1] ?? '')
    const multiline = value.length > 80 || value.includes('\n')
    return (
      <TextField
        label={fieldLabel(t, key)}
        value={value}
        onChange={(event) => onChange(path, event.target.value)}
        multiline={multiline}
        minRows={multiline ? 3 : 1}
        fullWidth
      />
    )
  }

  if (Array.isArray(value)) {
    return (
      <Stack spacing={1.5}>
        {value.map((item, index) => (
          <Accordion key={`${path.join('.')}.${index}`} defaultExpanded={typeof item === 'string'} disableGutters>
            <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                {typeof item === 'string' ? item || `#${index + 1}` : `${t('merchant.site.item')} ${index + 1}`}
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <ContentFields value={item} path={[...path, index]} onChange={onChange} />
            </AccordionDetails>
          </Accordion>
        ))}
      </Stack>
    )
  }

  if (isPlainObject(value)) {
    return (
      <Stack spacing={2}>
        {Object.entries(value).map(([key, child]) => (
          <ContentFields key={[...path, key].join('.')} value={child} path={[...path, key]} onChange={onChange} />
        ))}
      </Stack>
    )
  }

  return null
}

export default function SitePage() {
  const { t } = useT()
  const { toast } = useFeedback()
  const { data, isFetching, error } = useGetSiteQuery()
  const [updateSite] = useUpdateSiteMutation()
  const [content, setContent] = useState<SiteContent | null>(null)
  const [section, setSection] = useState<(typeof SECTION_ORDER)[number]>('seo')
  const [saving, setSaving] = useState(false)

  const title = t('merchant.site.title')

  useEffect(() => {
    document.title = title
  }, [title])

  useEffect(() => {
    if (error) toast(errorText(error, t('app.common.error')), 'error')
  }, [error, t, toast])

  useEffect(() => {
    if (data?.content) setContent(cloneContent(data.content))
  }, [data])

  const sections = useMemo(
    () => SECTION_ORDER.filter((key) => content && key in content),
    [content],
  )

  const onChange = (path: Array<string | number>, value: unknown) => {
    setContent((current) => (current ? (setAtPath(current, path, value) as SiteContent) : current))
  }

  const submit = async () => {
    if (!content) return
    setSaving(true)
    try {
      const saved = await updateSite({ content }).unwrap()
      setContent(cloneContent(saved.content))
      toast(t('app.common.saved'), 'success')
    } catch (err) {
      toast(errorText(err, t('app.common.error')), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <PageContainer>
      <Stack spacing={2}>
        <Typography variant="h5" sx={{ fontWeight: 800 }}>
          {title}
        </Typography>
        <SectionCard
          title={t('merchant.site.host')}
          subtitle={data?.landing_domain || t('merchant.site.host_empty')}
          icon={<LanguageRoundedIcon />}
        />
        <Surface sx={{ p: { xs: 2, sm: 3 } }}>
          {isFetching && !content ? (
            <CircularProgress />
          ) : content ? (
            <Stack spacing={2.5}>
              <Tabs
                value={sections.includes(section) ? section : sections[0]}
                onChange={(_, value: (typeof SECTION_ORDER)[number]) => setSection(value)}
                variant="scrollable"
                allowScrollButtonsMobile
              >
                {sections.map((key) => (
                  <Tab key={key} value={key} label={t(`merchant.site.sections.${key}`)} />
                ))}
              </Tabs>
              <ContentFields value={content[section]} path={[section]} onChange={onChange} />
              <Button variant="contained" onClick={() => void submit()} disabled={saving} sx={{ alignSelf: 'flex-start' }}>
                {saving ? <CircularProgress size={22} color="inherit" /> : t('merchant.actions.save')}
              </Button>
            </Stack>
          ) : null}
        </Surface>
      </Stack>
    </PageContainer>
  )
}
