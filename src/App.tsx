'use client';

import { useEffect, useRef, useState } from 'react';
import CemeteryFlag from './CemeteryFlag';
import { ArrowUpRight, Check, ChevronDown, Flower2, MapPin, MessageCircle, Phone, Truck, X } from 'lucide-react';

const services = [
  { title: 'Перевозка', text: 'Бережная транспортировка. Обсудим адрес, маршрут и необходимые условия.', image: "service-transport.webp" },
  { title: 'Организация прощания', text: 'Помощь с подготовкой церемонии с учётом пожеланий семьи.', image: "service-farewell.webp" },
  { title: 'Сопровождение', text: 'Разберём последовательность действий и вопросы организации.', image: "service-support.webp" },
];
const questions = [
  ['Как заказать перевозку?', 'Свяжитесь с компанией по телефону или в мессенджере. Сообщите адрес отправления, место назначения и желаемое время. Условия и стоимость необходимо согласовать до заказа.'],
  ['Что сообщить при первом обращении?', 'Достаточно кратко описать ситуацию, назвать адрес и оставить способ связи. Остальные детали можно обсудить в разговоре.'],
  ['Как узнать стоимость?', 'Стоимость зависит от маршрута, условий перевозки и выбранных услуг. Попросите предварительный расчёт с перечнем работ до подтверждения заказа.'],
  ['Можно ли обратиться только за перевозкой?', 'В этом макете перевозка предусмотрена как отдельная услуга. Доступные маршруты и условия нужно уточнить у компании.'],
];

export default function Home() {
  useEffect(() => { document.documentElement.dataset.cardVariant = 'whole'; return () => { delete document.documentElement.dataset.cardVariant; }; }, []);
  const isBlog = window.location.pathname.endsWith('/blog.html');
  const isMonuments = window.location.pathname.endsWith('/monuments.html');
  const dialog = useRef<HTMLDialogElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const contactTrigger = useRef<HTMLElement | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (closeTimer.current) clearTimeout(closeTimer.current); }, []);
  function resetClosing() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
    dialog.current?.removeAttribute('data-closing');
  }
  function closeContact() {
    const modal = dialog.current;
    if (!modal?.open || modal.hasAttribute('data-closing')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      modal.close();
      return;
    }
    modal.setAttribute('data-closing', 'true');
    closeTimer.current = setTimeout(() => { modal.close(); resetClosing(); }, 180);
  }
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuToggle.current?.focus();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);
  function finishContact() {
    setContactOpen(false);
    resetClosing();
    const trigger = contactTrigger.current;
    if (trigger?.isConnected && trigger.getClientRects().length) trigger.focus();
  }
  const [contactTitle, setContactTitle] = useState('Давайте обсудим, какая помощь нужна');
  const [contactOpen, setContactOpen] = useState(false);
  const isAssistance = contactTitle === 'Помощь в захоронении участников СВО';

  function openContact(transport: boolean | 'monument' | 'svo' = false) {
    if (!dialog.current?.open) contactTrigger.current = document.activeElement as HTMLElement;
    setContactTitle(transport === 'svo' ? 'Помощь в захоронении участников СВО' : transport === 'monument' ? 'Заказать памятник' : transport ? 'Заказать перевозку' : 'Давайте обсудим, какая помощь нужна');
    setMenuOpen(false);
    setContactOpen(true);
    resetClosing();
    if (!dialog.current?.open) dialog.current?.showModal();
  }

  const [expandedService, setExpandedService] = useState<number | null>(null);
  function serviceCard(title: string, text: string, image: string, index: number) {
    const expanded = expandedService === index;
    return <article key={title} className={'expandable-service' + (index === 3 ? ' monument-order' : '') + (expanded ? ' is-expanded' : '')}>
      <button className="service service-illustrated" aria-expanded={expanded} aria-controls={'service-panel-' + index} onClick={(event) => {
        event.currentTarget.parentElement?.setAttribute('data-keyboard', String(event.detail === 0));
        setExpandedService(expanded ? null : index);

      }}>
        <img className="service-illustrated-image" src={'./images/' + image} alt="" loading="lazy" width="1200" height="800" />
        <h3>{title}</h3><p>{text}</p><span className="service-action">{expanded ? 'Свернуть' : 'Подробнее'} <ChevronDown size={18} /></span>
      </button>
      <div id={'service-panel-' + index} className="service-reveal" inert={!expanded} aria-hidden={!expanded}>
        <div className="service-reveal-clip"><div className="service-reveal-content">
          <div className="inline-contact-options"><div><Phone size={22} /><strong>По телефону</strong><span>Номер будет добавлен</span></div>
          <div className="inline-socials">{[['max','MAX'],['vk','VK'],['telegram','Telegram'],['whatsapp','WhatsApp']].map(([id,label]) => <button key={id} disabled title="Ссылка пока не добавлена"><span className={"inline-social-icon icon-" + id}><img src={'./images/social-'+id+(id === 'max' ? '-white' : ['vk','telegram'].includes(id) ? '-color' : '')+'.svg'} width="24" height="24" alt="" /></span>{label}</button>)}</div></div>
          <p className="contact-unavailable">Контакты компании пока не добавлены.</p>
        </div></div>
      </div>
    </article>;
  }

  return (
    <>
      <a className="skip-link" href="#main">Перейти к содержанию</a>
      <header className="site-header">
        <button className="header-assistance" onClick={() => openContact('svo')}><span>Помощь в захоронении<br />участников СВО</span><ArrowUpRight size={18} aria-hidden="true" /></button>
        <nav id="primary-navigation" aria-label="Основная навигация" className={menuOpen ? 'navigation is-open' : 'navigation'}>
          <a href="./monuments.html" aria-current={isMonuments ? 'page' : undefined}>Памятники</a>
          <a href="./blog.html" aria-current={isBlog ? 'page' : undefined}>Блог</a>
          <a href={(isMonuments || isBlog) ? './#services' : '#services'} onClick={() => setMenuOpen(false)}>Услуги</a>
          <a href={(isMonuments || isBlog) ? './#approach' : '#approach'} onClick={() => setMenuOpen(false)}>Наш подход</a>
          <a href={(isMonuments || isBlog) ? './#questions' : '#questions'} onClick={() => setMenuOpen(false)}>Вопросы</a>
          <a href="#contacts" onClick={() => setMenuOpen(false)}>Контакты</a>
          <a className="mobile-menu-phone" onClick={() => setMenuOpen(false)} href="#contacts" title="Пример номера — рабочий телефон будет добавлен позже"><span className="phone-number">8-800-123-45-67</span><span className="phone-example">Пример номера</span></a>
        </nav>
        <a className="header-phone" href="#contacts" title="Пример номера — рабочий телефон будет добавлен позже"><span className="phone-number">8-800-123-45-67</span><span className="phone-example">Пример номера</span></a>
        <button ref={menuToggle} aria-controls="primary-navigation" className="menu-toggle" aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <span className="gold-menu-bars" aria-hidden="true"><i /><i /><i /></span>}</button>
      </header>
      <main id="main">
        {isBlog ? <>
          <section className="container section blog-page" aria-labelledby="blog-title">
            <a className="back-link" href="./">← На главную</a>
            <p className="eyebrow">БЕЛОРЕЧЕНСКАЯ 10 · БЛОГ</p>
            <h1 id="blog-title">Полезное <em>рядом</em></h1>
            <p className="body-copy">Спокойно о том, что важно: подготовка к обращению, перевозка и оформление памятника.</p>
            <div className="blog-articles">
              <article><p className="eyebrow">ПЕРВОЕ ОБРАЩЕНИЕ</p><h2>С чего начать разговор</h2><p>Кратко расскажите, какая помощь нужна: перевозка, подготовка прощания или памятник. Назовите удобный способ связи и вопросы, которые хотите обсудить.</p><p>Перед подтверждением заказа уточните перечень услуг, стоимость и сроки. Договорённости удобно сохранить в одном сообщении.</p></article>
              <article><p className="eyebrow">ПЕРЕВОЗКА</p><h2>Что подготовить для заказа</h2><p>Запишите адрес отправления и место назначения, желаемые дату и время. Если есть особенности подъезда, сообщите о них заранее.</p><p>Обсудите маршрут, состав услуги и итоговую стоимость. Уточните, какая информация потребуется именно для вашей ситуации.</p><button className="button gold transport-order-preview" onClick={() => openContact(true)}>Заказать перевозку <ArrowUpRight size={18}/></button></article>
              <article><p className="eyebrow">ПАМЯТНИКИ</p><h2>Какие детали продумать заранее</h2><p>Соберите пожелания к форме и материалу, выберите фотографию, проверьте написание имени и дат. Если есть пример оформления, сохраните его для обсуждения.</p><p>До изготовления согласуйте макет, размеры, надпись, стоимость и условия установки.</p><a className="button gold" href="./monuments.html">Подробнее о памятниках <ArrowUpRight size={18}/></a></article>
            </div>
          </section>
        </> : isMonuments ? <>
          <section className="monuments-intro container section">
            <a className="back-link" href="./">← На главную</a>
            <p className="eyebrow">ПАМЯТНИКИ · ЕКАТЕРИНБУРГ</p>
            <h1>Память, <em>сохранённая в камне</em></h1>
            <p className="body-copy">Обсудим памятник, который бережно сохранит память о близком человеке. Начать можно с ваших пожеланий, фотографии или примера оформления.</p>
            <button className="button gold" onClick={() => openContact('monument')}>Обсудить памятник <ArrowUpRight size={18} /></button>
          </section>
          <section className="container section monuments-details">
            <p className="eyebrow">ЧТО ВАЖНО УЧЕСТЬ</p><h2>Продуманное <em>оформление</em></h2>
            <div className="steps">
              <article><span className="step-number">01</span><h3>Форма и материал</h3><p>Обсудим внешний вид, размеры и материал. Доступные варианты уточняются при обращении.</p></article>
              <article><span className="step-number">02</span><h3>Надписи и портрет</h3><p>Подготовьте имя, даты, фотографию и пожелания к надписи. Все детали необходимо согласовать заранее.</p></article>
              <article><span className="step-number">03</span><h3>Сроки и установка</h3><p>Условия изготовления, установки и итоговую стоимость уточним с учётом места и выбранного оформления.</p></article>
            </div>
          </section>
          <section className="transport-section"><div><p className="eyebrow">НАЧНЁМ С РАЗГОВОРА</p><h2>Поможем <em>обсудить детали</em></h2><p>Расскажите о ваших пожеланиях.<br />Каталог, цены и контакты готовятся к публикации.</p></div><button className="button gold" onClick={() => openContact('monument')}>Связаться по памятникам <ArrowUpRight size={18} /></button></section>
        </> : <>

        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-art">
            <picture><source media="(max-width: 1100px)" srcSet="./images/hero-belorechenskaya-mobile.webp" /><img className="hero-image" width="1774" height="887" decoding="async" src="./images/hero-belorechenskaya-fast.webp" alt="Золотая арка и чёрно-золотой логотип Белореченская 10 на фактурной стене" fetchPriority="high" /></picture>
            <picture aria-hidden="true"><source media="(max-width: 1100px)" srcSet="./images/hero-led-mobile.svg" /><img className="hero-image hero-led" width="1774" height="887" src="./images/hero-led-desktop.svg" alt="" decoding="async" /></picture>
            <div className="hero-shade" />
          </div>
          <div className="hero-content container">
              <h1 id="hero-title">Бережно поможем<br />в <em>трудный момент.</em></h1>
            <p className="hero-description">Организация прощания и перевозка.<br />С вниманием к вашей семье<br className="mobile-break" /> и уважением к памяти близкого.</p>
            <div className="hero-actions"><button className="button gold transport-order-preview" onClick={() => openContact(true)}><Truck size={19} /> Заказать перевозку <ArrowUpRight size={18} /></button></div>
            
          </div>
        </section>

        <section className="services section atmosphere-section" id="services">
          <div className="section-heading"><div><h2>Возьмём на себя<br /><em>организационные заботы</em></h2></div><p className="section-intro">Вы можете обратиться за отдельной услугой<br />или обсудить организацию прощания целиком.</p></div>
          <aside className="family-support-note" aria-label="Помощь семьям">
            <p><strong>Захоронение детей до 16 лет — бесплатно.</strong><span>Расходы берёт на себя наша организация.</span></p>
          </aside>
          <div className="service-grid">{services.map(({ title, text, image }, index) => serviceCard(title, text, image, index))}</div>
        </section>


        <section className="approach section" id="approach">
          <div className="approach-copy"><p className="eyebrow">ПАМЯТНИКИ</p><h2>Сохраним память<br /><em>о дорогом человеке</em></h2><p className="body-copy">Обсудим памятник, который отразит ваши чувства и память о близком. Поможем определиться с формой, материалом и оформлением, согласуем детали и стоимость.</p><ul className="principles"><li><Check size={17} /><div><h3>Форма и материал</h3><p>Рассмотрим ваши пожелания к внешнему виду и размерам памятника.</p></div></li><li><Check size={17} /><div><h3>Портрет и памятная надпись</h3><p>Обсудим фотографию, имя, даты и слова, которые важно сохранить.</p></div></li><li><Check size={17} /><div><h3>Согласование деталей</h3><p>Стоимость, сроки и условия установки уточним до оформления заказа.</p></div></li></ul>{serviceCard('Памятники', 'Поможем выбрать форму, материал и оформление.', 'service-monuments.webp', 3)}</div>
        </section>
        <section className="steps-section section atmosphere-section"><div className="container"><p className="eyebrow">С ЧЕГО НАЧАТЬ</p><h2>Вам достаточно <em>связаться с нами</em></h2><div className="steps"><article><span className="step-number">01</span><h3>Расскажите о ситуации</h3><p>Позвоните или напишите.<br />Начнём с того, какая помощь нужна.</p></article><article><span className="step-number">02</span><h3>Обсудим детали</h3><p>Уточним пожелания, адреса,<br />сроки и состав услуг.</p></article><article><span className="step-number">03</span><h3>Согласуем порядок работы</h3><p>Определим стоимость<br />и последовательность действий.</p></article></div></div></section>

        <section className="transport-section"><div><p className="eyebrow">ПЕРЕВОЗКА В ЕКАТЕРИНБУРГЕ</p><h2>Помощь начинается<br /><em>с одного обращения</em></h2><p>Сообщите адрес и нужный маршрут.<br />Остальные детали обсудим вместе.</p></div><button className="button gold transport-order-preview" onClick={() => openContact(true)}><Truck size={19} /> Заказать перевозку <ArrowUpRight size={18} /></button></section>

        <section className="faq-section section" id="questions"><div><p className="eyebrow">ОТВЕТЫ НА ВОПРОСЫ</p><h2>Чтобы стало<br /><em>немного понятнее</em></h2><p className="body-copy">Если ваш вопрос остался —<br />мы готовы его обсудить.</p><button className="text-link" onClick={() => openContact()}>Задать вопрос <ArrowUpRight size={17} /></button></div><div className="faq-list">{questions.map(([question, answer]) => <details key={question}><summary>{question}<ChevronDown size={18} /></summary><p>{answer}</p></details>)}</div></section>

        </>}
      </main>
      <footer className="site-footer" id="contacts">
        <div className="container footer-grid">
          <div className="footer-about">
            <a className="brand" href="./" aria-label="Белореченская 10 — на главную">
              <Flower2 size={32} strokeWidth={1} />
              <span>Белореченская 10<small>ЕКАТЕРИНБУРГ</small></span>
            </a>
            <p>С вниманием к людям.<br />С уважением к памяти.</p>
            <span className="footer-location"><MapPin size={15} /> Екатеринбург</span>
          </div>
          <nav className="footer-column" aria-label="Навигация в подвале">
            <h3>О компании</h3>
            <a href="./#approach">Наш подход</a>
            <a href="./#services">Услуги</a>
            <a href="./monuments.html" aria-current={isMonuments ? 'page' : undefined}>Памятники</a>
          <a href="./blog.html" aria-current={isBlog ? 'page' : undefined}>Блог</a>
            <a href="./#questions">Частые вопросы</a>
            <a href="#contacts">Контакты</a>
          </nav>
          <div className="footer-column">
            <h3>Помощь и услуги</h3>
            <button onClick={() => openContact(true)}>Заказать перевозку</button>
            <button onClick={() => openContact()}>Организация прощания</button>
            <button onClick={() => openContact()}>Сопровождение</button>
          </div>
          <div className="footer-column footer-connect">
            <h3>Свяжитесь с нами</h3>
            <button onClick={() => openContact()}><Phone size={16} /> По телефону <ArrowUpRight size={15} /></button>
            <button onClick={() => openContact()}><MessageCircle size={16} /> В мессенджере <ArrowUpRight size={15} /></button>
            <p>Телефон и ссылка на мессенджер<br />будут добавлены позже.</p>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© 2026 Белореченская 10 · Екатеринбург</span>
          <span>Предварительный макет. Услуги уточняются.</span>
          <a href="#">Наверх <ArrowUpRight size={15} /></a>
        </div>
      </footer>
      <dialog ref={dialog} aria-labelledby="contact-title" aria-describedby="contact-description" className={contactTitle === 'Заказать перевозку' ? 'contact-dialog transport-dialog' : isAssistance ? 'contact-dialog assistance-dialog' : 'contact-dialog'} onClose={finishContact} onCancel={(event) => { event.preventDefault(); closeContact(); }} onClick={(event) => { if (event.target !== event.currentTarget) return; const rect = event.currentTarget.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeContact(); }}>
        <button className="dialog-close" aria-label="Закрыть" onClick={closeContact}><X /></button><p className="eyebrow">ЕКАТЕРИНБУРГ</p><h2 id="contact-title">{contactTitle}</h2><p id="contact-description">{contactTitle === 'Заказать памятник' ? 'Расскажите о желаемой форме, материале и оформлении памятника. Если есть, подготовьте фотографию или пример.' : contactTitle === 'Заказать перевозку' ? 'Выберите удобный способ связи. Для перевозки подготовьте адрес отправления и место назначения.' : 'Расскажите, какая помощь вам нужна. Обсудим ваши пожелания и дальнейшие шаги.'}</p>{contactOpen && contactTitle === 'Помощь в захоронении участников СВО' && <CemeteryFlag />}{contactTitle === 'Заказать перевозку' && <img className="transport-photo" src="./images/transport-fords-clean.webp" alt="Два автомобиля Ford для перевозки" width="1200" height="800" />}{isAssistance ? <div className="assistance-contacts"><div className="inline-contact-options"><div><Phone size={22} /><strong>По телефону</strong><span>Номер будет добавлен</span></div><div className="inline-socials">{[['max','MAX'],['vk','VK'],['telegram','Telegram'],['whatsapp','WhatsApp']].map(([id,label]) => <button key={id} disabled title="Ссылка пока не добавлена"><span className={'inline-social-icon icon-'+id}><img src={'./images/social-'+id+(id==='max'?'-white':['vk','telegram'].includes(id)?'-color':'')+'.svg'} width="28" height="28" alt="" /></span>{label}</button>)}</div></div><p className="contact-unavailable">Контакты компании пока не добавлены.</p></div> : contactTitle === 'Заказать перевозку' ? <div className="dialog-options transport-contact-cards"><div><Phone size={23} /><strong>По телефону</strong><span>Номер будет добавлен</span></div><div className="messenger-icons-card"><div className="social-options" aria-label="Способы связи">{[['max','MAX'],['vk','VK'],['telegram','Telegram'],['whatsapp','WhatsApp']].map(([id,label]) => <button key={id} type="button" className={'social-option social-'+id} aria-label={label + ' — ссылка пока не добавлена'} disabled title={label + ' — ссылка пока не добавлена'}><span className="social-icon"><img src={'./images/social-'+id+'.svg'} alt="" width="28" height="28" /></span><span className="social-label">{label}</span></button>)}</div><p className="contact-unavailable">Ссылки на мессенджеры пока не добавлены.</p></div></div> : <div className="dialog-options"><div><Phone size={23} /><strong>По телефону</strong><span>Номер будет добавлен</span></div><div><MessageCircle size={23} /><strong>В мессенджере</strong><span>Ссылка будет добавлена</span></div></div>}{contactTitle !== 'Заказать перевозку' && !isAssistance && <p className="demo-note">Это предварительный макет. Приём обращений станет доступен после добавления контактов компании.</p>}{contactTitle !== 'Заказать перевозку' && !isAssistance && <button className="button outline" onClick={closeContact}>Вернуться на сайт</button>}
      </dialog>
    </>
  );
}
