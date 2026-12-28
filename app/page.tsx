import ReplyForm from './reply-form';

const MAP = 'https://www.google.com/maps/search/?api=1&query=Jumurdas%20mui%C5%BEa%2C%20Jumurda%2C%20LV-4844';

export default async function Page({ searchParams }: { searchParams: Promise<{ name?: string | string[] }> }) {
  // A link ending in ?name=Денис greets that guest by name.
  const { name } = await searchParams;
  const guest = typeof name === 'string' ? name.trim().slice(0, 60) : '';
  const phone = process.env.CONTACT_PHONE?.trim();

  return (
    <>
      <header className="hero">
        <img className="art tl" src="/img/tl.webp" alt="" width={972} height={950} />
        <img className="art tr" src="/img/tr.webp" alt="" width={270} height={336} />
        <img className="art bl" src="/img/bl.webp" alt="" width={348} height={252} />
        <img className="art br" src="/img/br.webp" alt="" width={1006} height={732} />
        <div className="card">
          <h1>
            <span className="kind">СВАДЬБА</span>
            <img className="names" src="/img/names.svg" alt="Глории и Сергея" width={2167} height={445} />
          </h1>
          <p className="date">19 июня 2027</p>
          <a className="btn" href="#reply">Ответить</a>
        </div>
      </header>

      <main>
        <section className="hello">
          <img className="seal" src="/img/seal.webp" alt="" width={380} height={392} />
          <h2 className="fancy">{guest ? `Здравствуйте, ${guest}!` : 'Дорогие гости!'}</h2>
          <p>Приглашаем вас разделить с нами этот особенный день.</p>
        </section>

        <section className="tint">
          <div className="in">
            <h2>Когда</h2>
            <p className="big">Суббота, 19 июня</p>
            <p>Приезжайте с&nbsp;13:00 до&nbsp;14:00.</p>
            <p className="big">Воскресенье, 20 июня</p>
            <p>Отъезд до&nbsp;13:00.</p>
          </div>
        </section>

        <section>
          <div className="in">
            <h2>Где</h2>
            <p className="big">Jumurdas muiža</p>
            <p>Jumurda, Madonas novads, LV-4844</p>
            <p>Около 110&nbsp;км от Риги.</p>
            <a className="btn light" href={MAP} target="_blank" rel="noopener">Показать на карте</a>
          </div>
        </section>

        <section className="reply" id="reply">
          <div className="panel">
            <ReplyForm />
            {phone && (
              <p className="call">
                Или просто позвоните нам:
                <a className="btn light" href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a>
              </p>
            )}
          </div>
        </section>
      </main>

      <footer>
        <p className="fancy">До встречи!</p>
        <p>Глория и Сергей</p>
      </footer>
    </>
  );
}
