'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';

export default function ReplyForm() {
  const [coming, setComing] = useState<boolean | null>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');
  const thanks = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state === 'done') thanks.current?.focus();
  }, [state]);

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const stop = (message: string, id: string) => {
      setError(message);
      document.getElementById(id)?.focus();
    };
    setError('');
    if (!String(data.get('name')).trim()) return stop('Напишите, пожалуйста, ваше имя.', 'name');
    if (coming === null) return stop('Выберите, пожалуйста: приедете или нет.', 'yes');
    if (coming && !data.get('people')) return stop('Выберите, пожалуйста, сколько вас будет.', 'people-1');

    setState('sending');
    try {
      const res = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.get('name'),
          coming,
          people: Number(data.get('people')),
          note: data.get('note'),
          website: data.get('website'),
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setState('done');
    } catch {
      setError('Ответ не отправился. Попробуйте ещё раз или скажите нам лично.');
      setState('idle');
    }
  }

  if (state === 'done') {
    return (
      <div className="thanks" ref={thanks} tabIndex={-1} role="status">
        <h2>Спасибо!</h2>
        <p>{coming ? 'Мы получили ваш ответ. Очень ждём вас!' : 'Мы получили ваш ответ. Жаль, что не увидимся.'}</p>
      </div>
    );
  }

  return (
    <>
      <h2>Вы приедете?</h2>
      <p className="lead">Ответьте, пожалуйста, до&nbsp;1&nbsp;марта.</p>
      <form onSubmit={send} noValidate>
        <div>
          <label className="q" htmlFor="name">Ваше имя и фамилия</label>
          <input type="text" id="name" name="name" autoComplete="name" maxLength={120} />
        </div>

        <fieldset>
          <legend className="q">Ваш ответ</legend>
          <div className="pick">
            <label>
              <input type="radio" id="yes" name="coming" checked={coming === true} onChange={() => setComing(true)} />
              Да, приеду
            </label>
            <label>
              <input type="radio" id="no" name="coming" checked={coming === false} onChange={() => setComing(false)} />
              Нет, не смогу
            </label>
          </div>
        </fieldset>

        {coming && (
          <fieldset>
            <legend className="q">Сколько вас будет вместе с детьми?</legend>
            <div className="pick count">
              {[1, 2, 3, 4, 5, 6].map(n => (
                <label key={n}>
                  <input type="radio" name="people" value={n} id={`people-${n}`} />
                  {n}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <div>
          <label className="q" htmlFor="note">Хотите что-то добавить?</label>
          <p className="hint" id="hint">Например: кто приедет с вами, есть ли аллергия. Можно оставить пустым.</p>
          <textarea id="note" name="note" rows={3} maxLength={1000} aria-describedby="hint" />
        </div>

        <label className="trap" aria-hidden="true">
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>

        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" disabled={state === 'sending'}>
          {state === 'sending' ? 'Отправляем…' : 'Отправить ответ'}
        </button>
      </form>
    </>
  );
}
