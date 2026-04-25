import { useContext, useEffect, useState } from 'react';
import { useFeatureIsOn } from '@growthbook/growthbook-react';
import { Trans, useTranslation } from 'react-i18next';

import { Button, Checkbox, Modal, Select } from 'react-daisyui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSave } from '@fortawesome/free-regular-svg-icons';
import { faCog } from '@fortawesome/free-solid-svg-icons';

import { TabItem, Tabs } from 'components/Tabs';
import { useToast } from 'components/Toast';
import { useSettings } from 'hooks/useSettings';
import { useUserData } from 'hooks/useUserData';
import { languageList } from 'utils/i18n';

import ConnectPatreon from './partials/ConnectPatreon';
import { SettingsModalContext } from './SettingsModalContext';

export default function SettingsModal() {
  const { user } = useUserData();
  const { settings: currentSettings, updateSettings } = useSettings();
  const { isOpen, setSettingsModalVisible } = useContext(SettingsModalContext);
  const [isSaving, setIsSaving] = useState(false);
  const [activeSection, setActiveSection] = useState<'general' | 'applications'>('general');

  const { addToast } = useToast();
  const { t, i18n } = useTranslation();
  const currentLanguage = i18n.language;
  const [language, setLanguage] = useState(currentLanguage);
  const [use12Hours, setUse12Hours] = useState(false);
  const [catchPaste, setCatchPaste] = useState(false);
  const trackNumbersEnabled = useFeatureIsOn('show-track-numbers');
  const connectPatreonFF = useFeatureIsOn('connect-patreon');
  const [showTrackNumbers, setShowTrackNumbers] = useState(false);

  useEffect(() => {
    if (currentSettings) {
      setLanguage(currentSettings.lang);
      setUse12Hours(currentSettings.use12Hours);
      setCatchPaste(currentSettings.catchPaste);
      setShowTrackNumbers(currentSettings.showTrackNumbers);
    }
  }, [currentSettings]);

  const close = () => setSettingsModalVisible(false);

  const saveAndClose = () => {
    setIsSaving(true);
    updateSettings(
      {
        lang: language,
        use12Hours,
        catchPaste,
        showTrackNumbers,
      },
      {
        onSuccess: () => {
          setIsSaving(false);
          setSettingsModalVisible(false);
          addToast({
            type: 'success',
            category: 'settings',
            message: 'settingsSavedSuccessfully',
          });
        },
        onError: () => {
          setIsSaving(false);
          addToast({
            type: 'warning',
            category: 'settings',
            rawMessage: 'Error saving settings',
          });
        },
      }
    );
  };

  if (!user) return null;

  return (
    <Modal
      id="SettingsModal"
      open={isOpen}
      onClose={close}
      className="bg-surface-3/80 backdrop-blur-sm"
      data-cy="SettingsModal"
    >
      <Modal.Header className="font-bold text-lg mb-2">
        <FontAwesomeIcon className="me-2 opacity-65" icon={faCog} />
        <Trans i18nKey="settingsFor">Settings for</Trans> {user.name}
      </Modal.Header>
      <Modal.Body>
        <form>
          <Tabs
            activeTab={activeSection}
            onTabChange={(id) => setActiveSection(id as 'general' | 'applications')}
            className="mb-4"
          >
            <TabItem id="general" data-cy="SettingsModal-tab-general">
              <Trans i18nKey="general">General</Trans>
            </TabItem>
            {connectPatreonFF && (
              <TabItem id="applications" data-cy="SettingsModal-tab-applications">
                <Trans i18nKey="applications">Applications</Trans>
              </TabItem>
            )}
          </Tabs>

          <div className="min-h-56 px-4 pt-2">
            {activeSection === 'general' && (
              <>
                <div className="form-control w-full">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center">
                    <label className="sm:w-1/3 mb-2 sm:mb-0" htmlFor="lang">
                      <Trans i18nKey="language">Language</Trans>
                    </label>
                    <div className="sm:w-2/3 w-full">
                      <Select
                        // size="sm"
                        name="lang"
                        className="w-full"
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        data-cy="SettingsModal-language"
                      >
                        <option value="auto">
                          (<Trans i18nKey="defaultLanguage">default</Trans>)
                        </option>
                        <optgroup label={t('availableLanguages')}>
                          {languageList.map((lang) => (
                            <option key={lang.code} value={lang.code}>
                              {lang.name}
                            </option>
                          ))}
                        </optgroup>
                      </Select>
                    </div>
                  </div>
                  <a
                    className="hidden sm:block text-right translationCTA mt-1 pe-1 opacity-70 hover:opacity-100 text-sm"
                    target="_blank"
                    rel="noopener noreferrer"
                    href={process.env.REACT_APP_LINK_TO_TRANSLATIONS}
                  >
                    <Trans i18nKey="translateYourLanguage">Translate your language</Trans>
                  </a>
                </div>

                <div className="form-control w-full mt-4 space-y-2">
                  <label className="cursor-pointer label justify-start gap-4">
                    <Checkbox name="use12Hours" checked={use12Hours} onChange={() => setUse12Hours(!use12Hours)} />
                    <span className="label-text">
                      <Trans i18nKey="use12HoursFormat">Use 12-hour format</Trans>
                    </span>
                  </label>
                  <label className="cursor-pointer label justify-start gap-4">
                    <Checkbox name="catchPaste" checked={catchPaste} onChange={() => setCatchPaste(!catchPaste)} />
                    <span className="label-text">
                      <Trans i18nKey="splitPastedText">Split pasted text</Trans>
                    </span>
                  </label>
                  {trackNumbersEnabled && (
                    <label className="cursor-pointer label justify-start gap-4">
                      <Checkbox
                        name="showTrackNumbers"
                        checked={showTrackNumbers}
                        onChange={() => setShowTrackNumbers(!showTrackNumbers)}
                      />
                      <span className="label-text">
                        <Trans i18nKey="showTrackNumbers">Show track numbers</Trans>
                      </span>
                    </label>
                  )}
                </div>
              </>
            )}

            {connectPatreonFF && activeSection === 'applications' && <ConnectPatreon />}
          </div>
        </form>
      </Modal.Body>
      <Modal.Actions>
        <Button className="btn-cancel" onClick={close} disabled={isSaving} data-cy="SettingsModal-cancel">
          <Trans i18nKey="cancel">Cancel</Trans>
        </Button>
        <Button
          className="btn-save"
          color="primary"
          onClick={saveAndClose}
          disabled={isSaving}
          data-cy="SettingsModal-save"
        >
          {isSaving && <span className="loading loading-spinner loading-sm me-2" role="status" aria-hidden="true" />}
          {!isSaving && <FontAwesomeIcon className="me-2" icon={faSave} />}
          <Trans i18nKey="saveSettings">Save</Trans>
        </Button>
      </Modal.Actions>
    </Modal>
  );
}
