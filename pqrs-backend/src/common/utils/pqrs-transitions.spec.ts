import { PqrsStatus } from '../enums/pqrs-status.enum';
import {
  getValidTransitions,
  isFinalState,
  isValidTransition,
} from './pqrs-transitions';

describe('PQRS status transitions', () => {
  it('allows only the configured transitions from pendiente', () => {
    expect(getValidTransitions(PqrsStatus.PENDIENTE)).toEqual([
      PqrsStatus.EN_PROCESO,
      PqrsStatus.CERRADO,
    ]);
    expect(isValidTransition(PqrsStatus.PENDIENTE, PqrsStatus.RESUELTO)).toBe(
      false,
    );
  });

  it('allows a resolved PQRS to close, but not reopen', () => {
    expect(isValidTransition(PqrsStatus.RESUELTO, PqrsStatus.CERRADO)).toBe(
      true,
    );
    expect(isValidTransition(PqrsStatus.RESUELTO, PqrsStatus.EN_PROCESO)).toBe(
      false,
    );
  });

  it('treats cerrado as a final state', () => {
    expect(isFinalState(PqrsStatus.CERRADO)).toBe(true);
    expect(getValidTransitions(PqrsStatus.CERRADO)).toEqual([]);
    expect(isValidTransition(PqrsStatus.CERRADO, PqrsStatus.PENDIENTE)).toBe(
      false,
    );
  });
});
