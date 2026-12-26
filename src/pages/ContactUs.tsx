import { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useUrlState } from '../hooks/useUrlState';
import SEO from '../components/SEO';
import { useI18n } from '../contexts/i18n';
import { buildCanonicalUrl, localizePath } from '../lib/seo/routesMetadata';
import { trackFormSubmission } from '../lib/analytics';

export default function ContactUs() {
  const { t, lang } = useI18n();
  const [fullName, setFullName] = useUrlState('fullName', '');
  const [email, setEmail] = useUrlState('email', '');
  const [subject, setSubject] = useUrlState('subject', '');
  const [message, setMessage] = useUrlState('message', '');
  const [isSubmitted, setIsSubmitted] = useUrlState('isSubmitted', false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email || !message) return;

    trackFormSubmission('contact', true);

    setIsSubmitted(true);
  };

  return (
    <article className="w-full h-full flex flex-col bg-white rounded-2xl p-6 md:p-10 shadow-sm border border-stone-200 max-w-2xl mx-auto space-y-8">
      <SEO
        title={t.contactTitle}
        description={t.contactDesc}
        canonicalUrl={localizePath('/contact', lang)}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'ContactPage',
          name: t.contactTitle,
          description: t.contactDesc,
          url: buildCanonicalUrl(lang, '/contact')
        }}
      />

      <div>
        <h1 className="text-3xl md:text-4xl font-headline text-stone-900 tracking-tight mb-3 font-bold">
          {t.contactTitle}
        </h1>
        <p className="text-stone-500 font-medium text-[15px] leading-relaxed">
          {t.contactExplanation}
        </p>
      </div>

      {isSubmitted ? (
        <div className="p-8 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-900 text-center space-y-4">
          <span className="material-symbols-outlined text-5xl text-emerald-600">check_circle</span>
          <p className="font-semibold text-xl">{t.messageSentSuccess}</p>
          <div className="pt-2">
            <button
              onClick={() => {
                setIsSubmitted(false);
                setFullName('');
                setEmail('');
                setSubject('');
                setMessage('');
              }}
              className="text-xs font-bold text-blue-600 hover:text-blue-800 underline"
            >
              {t.sendMessage}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="text-xs tracking-wider uppercase font-bold text-stone-500 mb-2 block">
              {t.fullName}
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-stone-900 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
              placeholder="e.g. John Doe"
            />
          </div>

          <div>
            <label className="text-xs tracking-wider uppercase font-bold text-stone-500 mb-2 block">
              {t.emailAddress}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-stone-900 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
              placeholder="e.g. john@example.com"
            />
          </div>

          <div>
            <label className="text-xs tracking-wider uppercase font-bold text-stone-500 mb-2 block">
              {t.subject}
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-stone-900 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
              placeholder="e.g. Feedback / Inquiry"
            />
          </div>

          <div>
            <label className="text-xs tracking-wider uppercase font-bold text-stone-500 mb-2 block">
              {t.message}
            </label>
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-stone-900 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none resize-y"
              placeholder="..."
            ></textarea>
          </div>

          <p className="text-xs text-stone-500 leading-relaxed">
            {(() => {
              const privacyNote: Record<string, { before: string; link: string; after: string }> = {
                he: {
                  before: 'בשליחת הטופס הנך מאשר/ת שימוש בפרטים לצורך מענה לפנייתך בלבד, בהתאם ל',
                  link: 'מדיניות הפרטיות',
                  after: '.',
                },
                en: {
                  before: 'By submitting this form, you agree that we may use your details solely to respond to your inquiry, in accordance with our ',
                  link: 'Privacy Policy',
                  after: '.',
                },
                es: {
                  before: 'Al enviar este formulario, aceptas que utilicemos tus datos únicamente para responder a tu consulta, según nuestra ',
                  link: 'Política de Privacidad',
                  after: '.',
                },
                fr: {
                  before: 'En envoyant ce formulaire, vous acceptez que vos coordonnées soient utilisées uniquement pour répondre à votre demande, conformément à notre ',
                  link: 'Politique de Confidentialité',
                  after: '.',
                },
                ar: {
                  before: 'بإرسال هذا النموذج، فإنك توافق على استخدام بياناتك للرد على استفسارك فقط وفقًا لـ',
                  link: 'سياسة الخصوصية',
                  after: '.',
                },
                ru: {
                  before: 'Отправляя форму, вы соглашаетесь на использование указанных данных исключительно для ответа на ваш запрос согласно ',
                  link: 'Политике конфиденциальности',
                  after: '.',
                },
              };
              const note = privacyNote[lang] || privacyNote.en;
              return (
                <>
                  {note.before}
                  <Link
                    to={localizePath('/privacy-policy', lang)}
                    className="text-blue-600 hover:underline font-medium"
                  >
                    {note.link}
                  </Link>
                  {note.after}
                </>
              );
            })()}
          </p>

          <button
            type="submit"
            className="w-full px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors shadow-sm cursor-pointer"
          >
            {t.sendMessage}
          </button>
        </form>
      )}
    </article>
  );
}
