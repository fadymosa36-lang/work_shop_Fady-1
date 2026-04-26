import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Briefcase, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-surface-900 dark:bg-surface-950 text-surface-300 border-t border-surface-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-display font-bold text-white">WorkerHub</span>
            </Link>
            <p className="text-sm leading-relaxed text-surface-400 mb-6">
              {t('footer.description')}
            </p>
            <div className="space-y-2">
              <a href="mailto:info@workerhub.com" className="flex items-center gap-2 text-sm text-surface-400 hover:text-primary-400 transition-colors">
                <Mail className="w-4 h-4" /> info@workerhub.com
              </a>
              <a href="tel:+201234567890" className="flex items-center gap-2 text-sm text-surface-400 hover:text-primary-400 transition-colors">
                <Phone className="w-4 h-4" /> +20 123 456 7890
              </a>
              <p className="flex items-center gap-2 text-sm text-surface-400">
                <MapPin className="w-4 h-4" /> Cairo, Egypt
              </p>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">{t('footer.quickLinks')}</h4>
            <ul className="space-y-2">
              {['aboutUs', 'careers', 'blog'].map(key => (
                <li key={key}>
                  <Link to="/" className="text-sm text-surface-400 hover:text-primary-400 transition-colors">
                    {t(`footer.${key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-white font-semibold mb-4">{t('footer.support')}</h4>
            <ul className="space-y-2">
              {['helpCenter', 'contact', 'faq'].map(key => (
                <li key={key}>
                  <Link to="/" className="text-sm text-surface-400 hover:text-primary-400 transition-colors">
                    {t(`footer.${key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-white font-semibold mb-4">{t('footer.legal')}</h4>
            <ul className="space-y-2">
              {['termsOfService', 'privacyPolicy'].map(key => (
                <li key={key}>
                  <Link to="/" className="text-sm text-surface-400 hover:text-primary-400 transition-colors">
                    {t(`footer.${key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-surface-800 text-center">
          <p className="text-sm text-surface-500">{t('footer.copyright')}</p>
        </div>
      </div>
    </footer>
  );
}
