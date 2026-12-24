import { ArrowUp, Check, Plus, Sparkles } from 'lucide-react'
import { useApp } from '../../../context/language'
import type { useQuickAdd } from '../hooks/useQuickAdd'

export function QuickAdd({
  text,
  input,
  added,
  error,
  typing,
  date,
  submit,
  edit,
  focus,
  change,
}: ReturnType<typeof useQuickAdd>) {
  const { t } = useApp()
  return (
    <form className={'quick glass ' + (added ? 'success' : '')} onSubmit={submit}>
      {added && (
        <div className="receipt" role="status">
          <strong>
            <Check size={16} />
            {t.sent}
          </strong>
          <b>{added.title}</b>
          <small>
            {date} · {added.time} {added.tag && ' · #' + added.tag} · {t.priority[added.priority]}
          </small>
          <button type="button" aria-label={t.again} title={t.again} onClick={edit}>
            <Plus size={20} />
          </button>
        </div>
      )}
      <div className="compose">
        <label htmlFor="quick-task">
          <Sparkles size={16} />
          {t.quick}
        </label>
        <div className="entry">
          <textarea
            enterKeyHint="done"
            id="quick-task"
            ref={input}
            rows={2}
            value={text}
            maxLength={90}
            placeholder={t.example}
            aria-label={t.add}
            aria-invalid={error}
            aria-describedby={error ? 'quick-error' : undefined}
            spellCheck="false"
            tabIndex={added ? -1 : 0}
            className={typing ? 'typing' : ''}
            onFocus={(e) => focus(e.currentTarget)}
            onChange={(e) => change(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) submit(e)
            }}
          />
          <button aria-label={t.add} title={t.add} type="submit" disabled={!!added}>
            <ArrowUp size={20} />
          </button>
        </div>
        {error && (
          <small id="quick-error" role="alert">
            {t.invalid}
          </small>
        )}
      </div>
    </form>
  )
}
