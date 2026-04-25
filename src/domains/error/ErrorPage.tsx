import { showReportDialog } from '@sentry/react';

import { Button, Navbar } from 'react-daisyui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faBolt, faCompactDisc, faHeadphonesAlt, faPaperPlane } from '@fortawesome/free-solid-svg-icons';

/* ToDo: Translate this whole page? What about i18n lib errors? */

const ErrorPage = ({ error, eventId, resetError }: { error?: any; eventId?: string; resetError?: () => void }) => {
  const reloadPage = () => {
    window.location.reload();
    return false;
  };

  const resetOrGoHome = () => {
    try {
      if (resetError) {
        resetError();
      }
    } catch (error) {
      // eslint-disable-next-line react-compiler/react-compiler
      window.location.href = '/';
      window.location.reload();
    }
  };

  let username;
  try {
    username = JSON.parse(localStorage.getItem('user'))?.name;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn('Unable to fetch username from localStorage', error);
  }

  const fillReport = () => {
    showReportDialog({
      eventId,
      // labelName: `${t('username')} (last.fm)`,
      // lang: i18n.language,
      user: {
        name: username,
      },
      title: 'Crash report',
      subtitle: 'The developer has been notified.',
      subtitle2: "If you'd like to help, tell us what happened below. Thanks in advance!",
      onClose: resetOrGoHome,
    });
  };

  return (
    <>
      <Navbar className="bg-neutral text-neutral-content z-50">
        <a href="/" className="btn btn-ghost normal-case text-xl flex-1 justify-start">
          <FontAwesomeIcon icon={faHeadphonesAlt} className="me-2" />
          Open Scrobbler
        </a>
      </Navbar>

      <div className="w-11/12 sm:w-10/12 md:w-8/12 lg:w-1/2 mx-auto mt-8">
        <div className="text-center mb-4">
          <FontAwesomeIcon icon={faBolt} transform="shrink-8 up-3 right-4 rotate-30" mask={faCompactDisc} size="4x" />
          <h2 className="h2 mt-2 mb-0 text-white">Sorry, there was a problem!</h2>
          <p className="text-base-content/75">An unexpected problem occurred. It&apos;s not your fault.</p>
        </div>
        <h3 className="h3">What now?</h3>
        <p>
          In most cases you will be able to continue using the application by clicking the <em>Go back</em> button. If
          that doesn&apos;t work,{' '}
          <button className="btn btn-link p-0" style={{ top: '-2px' }} onClick={reloadPage}>
            please refresh the page
          </button>
          .
        </p>
        <p>
          It would be very helpful to{' '}
          <button className="btn btn-link p-0" style={{ top: '-2px' }} onClick={fillReport}>
            send a crash report
          </button>{' '}
          if you can spare a few minutes :)
        </p>

        <details className="my-2 collapse collapse-arrow bg-base-200">
          <summary className="collapse-title text-xl font-medium">Technical details</summary>
          <div className="collapse-content">
            <div className="card bg-base-100 p-4 shadow-xl">
              <code className="text-sm bg-base-300 p-2 rounded">{error && error.toString()}</code>
              <p className="pt-3">
                If you understand what is going on here, your feedback will be very helpful!
                <br />
                Fixes would be well received as well :)
              </p>
              <a
                className="block mt-2 link link-hover"
                target="_blank"
                rel="noopener noreferrer"
                href="https://github.com/elamperti/OpenWebScrobbler/blob/main/CONTRIBUTING.md#fixing-bugs"
              >
                How to contribute →
              </a>
            </div>
          </div>
        </details>

        <details className="mb-4 collapse collapse-arrow bg-base-200">
          <summary className="collapse-title text-xl font-medium">I need more help!</summary>
          <div className="collapse-content">
            <p className="py-2">
              This project is maintained by one developer in his spare time. You can ask for help{' '}
              <strong>politely</strong> in{' '}
              <a
                className="link link-hover"
                target="_blank"
                rel="noopener noreferrer"
                href="https://discord.gg/SEDp6Zy"
              >
                our Discord server
              </a>
              . Be patient and someone will help you!
            </p>
          </div>
        </details>

        <div className="mt-8 flex flex-col sm:flex-row justify-center items-center gap-4">
          <Button color="primary" onClick={resetError}>
            <FontAwesomeIcon icon={faArrowLeft} className="me-2" />
            Return to the scrobbler
          </Button>
          <Button onClick={fillReport}>
            Tell us what happened
            <FontAwesomeIcon icon={faPaperPlane} className="ms-2" />
          </Button>
        </div>
      </div>
    </>
  );
};

export default ErrorPage;
