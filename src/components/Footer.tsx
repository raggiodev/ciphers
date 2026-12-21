import type { Translations } from '../i18n/translations';

interface FooterProps {
  t: Translations;
}

export function Footer({ t }: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <p>{t.footerPrivacyNote}</p>
        <p>
          {t.footerCreditPrefix}{' '}
          <a
            href="https://raggiodev.com"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link"
          >
            {t.authorCreditName}
          </a>
        </p>
      </div>
    </footer>
  );
}
