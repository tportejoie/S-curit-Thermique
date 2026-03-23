import { describe, it, expect } from 'vitest';
import { assessSeverity, assessProbability } from './severityProbability';

describe('assessSeverity', () => {
  it('returns negligible for deltaTad < 50', () => {
    expect(assessSeverity(0)).toBe('negligible');
    expect(assessSeverity(49.9)).toBe('negligible');
  });
  it('returns medium for 50 <= deltaTad < 200', () => {
    expect(assessSeverity(50)).toBe('medium');
    expect(assessSeverity(143.2)).toBe('medium');
    expect(assessSeverity(199.9)).toBe('medium');
  });
  it('returns critical for 200 <= deltaTad < 400', () => {
    expect(assessSeverity(200)).toBe('critical');
    expect(assessSeverity(399.9)).toBe('critical');
  });
  it('returns catastrophic for deltaTad >= 400', () => {
    expect(assessSeverity(400)).toBe('catastrophic');
    expect(assessSeverity(1000)).toBe('catastrophic');
  });
});

describe('assessProbability', () => {
  it('returns frequent for TMRad < 1', () => {
    expect(assessProbability(0.5)).toBe('frequent');
  });
  it('returns probable for 1 <= TMRad < 8', () => {
    expect(assessProbability(1)).toBe('probable');
    expect(assessProbability(7.9)).toBe('probable');
  });
  it('returns occasional for 8 <= TMRad < 24', () => {
    expect(assessProbability(8)).toBe('occasional');
    expect(assessProbability(23.9)).toBe('occasional');
  });
  it('returns seldom for 24 <= TMRad < 50', () => {
    expect(assessProbability(24)).toBe('seldom');
  });
  it('returns remote for 50 <= TMRad < 100', () => {
    expect(assessProbability(50)).toBe('remote');
  });
  it('returns almost_impossible for TMRad >= 100', () => {
    expect(assessProbability(100)).toBe('almost_impossible');
  });
});
