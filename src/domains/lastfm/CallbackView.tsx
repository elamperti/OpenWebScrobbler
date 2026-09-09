import { Trans } from 'react-i18next';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';

import { ProgressItem } from 'components/ProgressItem';

import type { MouseEventHandler, ReactNode } from 'react';

type StepState = {
  isLoading?: boolean;
  isError?: boolean;
  isDone?: boolean;
};

export type CallbackViewProps = {
  showTurnstileStep: boolean;
  turnstileStep: StepState;
  authStep: StepState;
  userStep: StepState;
  settingsStep: StepState;
  // Present only when Last.fm rejected the token; renders the code/details block.
  validationError?: { code?: string | number; message?: string };
  // Set for the generic "unexpected error" case (user or settings fetch failed).
  showGenericError?: boolean;
  showTryAgain?: boolean;
  tryAgainHref: string;
  onTryAgain: MouseEventHandler<HTMLAnchorElement>;
  // Live Turnstile widget, rendered below the panel; kept as a slot so this view stays pure.
  turnstileSlot?: ReactNode;
};

export function CallbackView({
  showTurnstileStep,
  turnstileStep,
  authStep,
  userStep,
  settingsStep,
  validationError,
  showGenericError = false,
  showTryAgain = false,
  tryAgainHref,
  onTryAgain,
  turnstileSlot,
}: CallbackViewProps) {
  const hasError = !!validationError || showGenericError;

  return (
    <div className="mt-3 mt-sm-2 max-w-120 mx-auto" data-cy="Callback-container">
      <h3 className="h2 mb-3 text-center">
        <Trans i18nKey="startingSession">Logging you in...</Trans>
      </h3>

      <div className="row px-4 bg-base-200">
        <div className="block jumbotron rounded px-3 px-sm-4 py-3 py-sm-5 py-md-4 col-12 offset-0 col-md-8 offset-md-2 col-lg-6 offset-lg-3">
          {showTurnstileStep && (
            <ProgressItem {...turnstileStep}>
              <Trans i18nKey="verifyingHuman">Are we human? Or are we dancer 🕺🏻</Trans>
            </ProgressItem>
          )}

          <ProgressItem {...authStep}>
            <Trans i18nKey="finishingValidation">Validating token with Last.fm</Trans>
          </ProgressItem>

          <ProgressItem {...userStep}>
            <Trans i18nKey="gettingLastfmUser">Getting Last.fm user details</Trans>
          </ProgressItem>

          <ProgressItem {...settingsStep}>
            <Trans i18nKey="fetchingUserSettings">Retrieving your preferences</Trans>
          </ProgressItem>

          {hasError && (
            <div className="mt-3" data-cy="Callback-issues-block">
              <div className="border border-secondary rounded px-3 py-2 mb-3">
                <h4 className="text-error">
                  <Trans i18nKey="validationFailed">Something went wrong!</Trans>
                </h4>
                <p className="mb-0">
                  {validationError && (
                    <>
                      <strong>Code</strong>: {validationError.code}
                      <br />
                      <strong>Details</strong>: {validationError.message}
                    </>
                  )}
                  {showGenericError && (
                    <Trans i18nKey="loginError.message">There was an unexpected error logging in.</Trans>
                  )}
                </p>
              </div>
              {showTryAgain && (
                <div className="ms-2 text-end">
                  <a
                    href={tryAgainHref}
                    className="btn btn-sm py-2 px-3 btn-primary border border-primary"
                    data-cy="Callback-try-again"
                    onClick={onTryAgain}
                  >
                    <Trans i18nKey="tryAgain">Try again</Trans>
                    <FontAwesomeIcon icon={faArrowRight} className="ms-1" />
                  </a>
                </div>
              )}
            </div>
          )}
        </div>

        {turnstileSlot}
      </div>
    </div>
  );
}
