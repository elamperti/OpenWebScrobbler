import { render } from '@testing-library/react';

import i18n from '../utils/i18n';
import DateTimePicker from './DateTimePicker';

const use12Hours = false;
vi.mock('hooks/useSettings', async () => ({
  ...(await vi.importActual('hooks/useSettings')),
  useSettings: () => ({ settings: { use12Hours } }),
}));

describe('DateTime Picker', () => {
  beforeEach(() => {
    i18n.init();
  });

  it('renders correctly', () => {
    const dummyDate = new Date();
    const onChange = vi.fn();
    render(<DateTimePicker onChange={onChange} value={dummyDate} />);

    expect(onChange).not.toHaveBeenCalled();
  });

  // Note: date/time changes are covered by the E2E tests (e2e/scrobbleSong/scrobble-song-submit.spec.ts)
});
