'use client'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button, useConfig, useDocumentInfo, useForm, useFormModified, useFormProcessing, useOperation, useTranslation } from '@payloadcms/ui'

/**
 * The save buttons again at the bottom of every edit page, so a long form can be saved without scrolling up.
 * They press the buttons in the top bar, which keep the saving, permission and publishing rules in one place.
 */
export function BottomSave() {
  const { t } = useTranslation()
  const { getEntityConfig } = useConfig()
  const { collectionSlug, globalSlug, hasPublishPermission, hasPublishedDoc, hasSavePermission, isTrashed, unpublishedVersionCount, uploadStatus } = useDocumentInfo()
  const { disabled: locked } = useForm()
  const changed = useFormModified()
  const processing = useFormProcessing()
  const operation = useOperation()
  const marker = useRef<HTMLSpanElement>(null)
  const [form, setForm] = useState<HTMLFormElement | null>(null)

  useEffect(() => {
    const parent = marker.current?.closest('form')
    // The first-administrator screen shows the same fields with its own button and no top bar.
    if (parent?.querySelector('.doc-controls')) setForm(parent)
  }, [])

  const entity = collectionSlug ? getEntityConfig({ collectionSlug }) : globalSlug ? getEntityConfig({ globalSlug }) : null
  const drafts = Boolean(entity && typeof entity.versions === 'object' && entity.versions.drafts)
  const busy = locked || processing || uploadStatus === 'uploading'
  const nothingToSave = operation === 'update' && !changed
  const press = (id: string) => form?.querySelector<HTMLButtonElement>(`.doc-controls #${id}`)?.click()

  return (
    <>
      <span ref={marker} hidden />
      {form &&
        hasSavePermission &&
        !isTrashed &&
        createPortal(
          <div className="kem-save">
            {drafts && (
              <Button buttonStyle="secondary" size="medium" margin={false} disabled={busy || nothingToSave} onClick={() => press('action-save-draft')}>
                {t('version:saveDraft')}
              </Button>
            )}
            {(!drafts || hasPublishPermission) && (
              <Button
                size="medium"
                margin={false}
                disabled={busy || (drafts ? !changed && unpublishedVersionCount === 0 && hasPublishedDoc : nothingToSave)}
                onClick={() => press('action-save')}
              >
                {t(drafts ? 'version:publishChanges' : 'general:save')}
              </Button>
            )}
          </div>,
          form,
        )}
    </>
  )
}
