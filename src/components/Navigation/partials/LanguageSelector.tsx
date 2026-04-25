import ReactGA from 'react-ga-neo';
import { useTranslation } from 'react-i18next';

import { Dropdown } from 'react-daisyui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGlobe } from '@fortawesome/free-solid-svg-icons';

import { useLanguage } from 'hooks/useLanguage';
import { useSettings } from 'hooks/useSettings';
import { useUserData } from 'hooks/useUserData';
import { languageList } from 'utils/i18n';

import './LanguageSelector.scss';

export default function LanguageSelector({ className = '' }: { className?: string }) {
  const { t } = useTranslation();
  const { isLoggedIn } = useUserData();
  const { updateSettings } = useSettings();
  const { currentLanguage, setLanguage } = useLanguage();

  function changeLanguage(el) {
    const lang = el.target.dataset.lang;
    ReactGA.event({
      category: 'Language',
      action: 'Change',
      label: lang,
    });

    // Apply the language immediately so the UI updates on click. For logged-in
    // users we also persist it via updateSettings, but the visible change must
    // not wait on the network round-trip to the settings endpoint.
    setLanguage(lang);

    if (isLoggedIn) {
      updateSettings({
        lang,
      });
    }
  }

  return (
    <Dropdown data-cy="LanguageSelector" className={`ows-LanguageSelector dropdown-start sm:dropdown-end ${className}`}>
      <Dropdown.Toggle
        title="Select language"
        button={false}
        className="btn btn-neutral btn-ghost normal-case text-base-content/70 hover:text-base-content font-medium px-2 py-1 h-8.25 border-0 mx-2"
      >
        <FontAwesomeIcon icon={faGlobe} />
        <span className="inline sm:hidden lg:inline ms-2">{t('language')}</span>
      </Dropdown.Toggle>
      <Dropdown.Menu className="bg-base-200 z-1 w-80 lg:w-96 p-2 shadow grid grid-cols-2 lg:grid-cols-3 text-base-content/70">
        {languageList.map((lang) => (
          <Dropdown.Item
            key={lang.code}
            className={
              lang.code === currentLanguage ? 'text-accent hover:text-accent-content' : 'hover:text-base-content'
            }
            data-lang={lang.code}
            onClick={changeLanguage as any}
          >
            {lang.name}
          </Dropdown.Item>
        ))}
        <a
          className="px-2 hidden sm:block text-center text-xs text-base-content/60 hover:text-base-content/75 mt-2 col-span-full"
          href={process.env.REACT_APP_LINK_TO_TRANSLATIONS}
        >
          {t('translateYourLanguage')}
        </a>
      </Dropdown.Menu>
    </Dropdown>
  );
}
