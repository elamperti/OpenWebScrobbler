import { useMemo } from 'react';
import { DayPicker } from '@daypicker/react';
import addDays from 'date-fns/addDays';
import format from 'date-fns/format';
import subDays from 'date-fns/subDays';
import ReactGA from 'react-ga-neo';
import { useTranslation } from 'react-i18next';

import { Input } from 'react-daisyui';
import TimeKeeper from 'react-timekeeper';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendarAlt, faClock } from '@fortawesome/free-regular-svg-icons';

import { useSettings } from 'hooks/useSettings';

import '@daypicker/react/style.css';
import './DateTimePicker.css';

import Icon from './Icon';

import type { PropsWithChildren } from 'react';

interface DateTimePickerProps {
  className?: string;
  onChange: (timestamp: Date) => void;
  value: Date;
}

export default function DateTimePicker({ className = '', onChange, value }: DateTimePickerProps) {
  const { settings } = useSettings();
  const { t } = useTranslation();
  const openDatePicker = () => {
    // The native Popover API only treats <button> as an invoker, so opening
    // from the input field has to be done imperatively.
    const popover = document.getElementById('rdp-popover');
    if (popover && !popover.matches(':popover-open')) popover.showPopover();
  };
  // The clock button is a declarative popover invoker (popoverTarget); this
  // only logs the analytics event when the toggle is about to open it.
  const trackTimePicker = () => {
    const popover = document.getElementById('timekeeper-popover');
    if (popover && !popover.matches(':popover-open')) {
      ReactGA.event({
        category: 'Interactions',
        action: 'Open time picker',
      });
    }
  };
  const hideTimePicker = () => document.getElementById('timekeeper-popover')?.hidePopover();
  const minDate = useMemo(() => subDays(new Date(), 14), []);
  const maxDate = useMemo(() => addDays(new Date(), 1), []);

  const handleDateChange = (timestamp) => {
    // Restore hours and minutes
    timestamp.setHours(value.getHours());
    timestamp.setMinutes(value.getMinutes());
    timestamp.setSeconds(value.getSeconds());

    onChange(timestamp);
  };

  // This is almost the same as handleTimeChange, but I've separated it
  // because I'm deprecating react-timekeeper and it will be removed in the future
  const handleTimeInputChange = (e) => {
    const newTime = e.target.value;
    if (!newTime) return;

    const [hour, minute, seconds] = newTime.split(':');
    const timestamp = new Date(value);

    timestamp.setHours(hour);
    timestamp.setMinutes(minute);
    timestamp.setSeconds(seconds || 0); // iOS may not give us seconds
    timestamp.setMilliseconds(0);

    onChange(timestamp);
  };

  const handleTimeChange = (newTime) => {
    const timestamp = new Date(value);
    timestamp.setHours(newTime.hour);
    timestamp.setMinutes(newTime.minute);
    timestamp.setSeconds(0);
    timestamp.setMilliseconds(0);
    onChange(timestamp);
  };

  return (
    <div className={`DateTimePicker grid grid-cols-2 gap-4 w-full ${className}`} data-cy="DateTimePicker">
      <div className="join">
        <button type="button" popoverTarget="rdp-popover" className="join-item btn btn-sm no-animation px-3">
          <FontAwesomeIcon icon={faCalendarAlt} />
        </button>
        <Input
          style={{ anchorName: '--rdp-input' } as React.CSSProperties}
          id="rdp-input"
          size="sm"
          className="join-item flex-1 text-center cursor-pointer"
          data-cy="DateTimePicker-date"
          value={format(value, t('dates.format.short'))}
          readOnly
          onClick={openDatePicker}
        />
      </div>
      <div
        popover="auto"
        id="rdp-popover"
        className="dropdown"
        style={{ positionAnchor: '--rdp-input' } as React.CSSProperties}
      >
        <DayPicker
          animate
          mode="single"
          selected={value}
          onSelect={handleDateChange}
          startMonth={minDate}
          endMonth={maxDate}
          disabled={{ before: minDate, after: maxDate }}
          footer={t('lastfmWillRejectOldTimestamps')}
          components={{
            Footer: ({ children }: PropsWithChildren) => (
              <div className="text-info bg-info/10 rounded-md w-0 min-w-full mt-2 p-2 px-4 text-xs flex items-start gap-2">
                <Icon icon="lightbulb" className="mt-0.5 shrink-0" />
                <span>{children}</span>
              </div>
            ),
          }}
          // locale={}
        />
      </div>
      <div className="join" id="TimePickerInputGroup">
        <button
          type="button"
          popoverTarget="timekeeper-popover"
          onClick={trackTimePicker}
          className="join-item btn btn-sm no-animation px-3"
          id="TimePickerInputGroupClock"
        >
          <FontAwesomeIcon icon={faClock} />
        </button>
        <Input
          style={{ anchorName: '--timekeeper-input' } as React.CSSProperties}
          id="TimePicker"
          size="sm"
          className="text-center join-item flex-1"
          data-cy="DateTimePicker-time"
          type="time"
          step="1"
          pattern="^([01]?\d|2[0-3]):[0-5]\d$"
          onInput={handleTimeInputChange as any}
          value={format(value, 'HH:mm:ss')}
          // invalid={value > maxDate}
        />
      </div>
      <div
        popover="auto"
        id="timekeeper-popover"
        className="dropdown"
        style={{ positionAnchor: '--timekeeper-input' } as React.CSSProperties}
      >
        <TimeKeeper
          hour24Mode={!settings?.use12Hours}
          time={format(value, 'H:mm')}
          switchToMinuteOnHourSelect={true}
          switchToMinuteOnHourDropdownSelect={true}
          closeOnMinuteSelect={true}
          onChange={handleTimeChange}
          onDoneClick={hideTimePicker}
          doneButton={() => null}
        />
      </div>
    </div>
  );
}
