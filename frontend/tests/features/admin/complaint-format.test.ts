import { describe, expect, it } from 'vitest';
import { deadlineLevel, deadlineText, formatDueDate } from '@/features/admin/complaint-format';

describe('complaint-format', () => {
  it('el texto del plazo distingue vencida, hoy, un día y varios', () => {
    expect(deadlineText(-2)).toBe('Vencida');
    expect(deadlineText(0)).toBe('Vence hoy');
    expect(deadlineText(1)).toBe('Vence en 1 día');
    expect(deadlineText(9)).toBe('Vence en 9 días');
  });

  it('resalta desde 3 días hábiles hacia abajo', () => {
    expect(deadlineLevel(-1)).toBe('late');
    expect(deadlineLevel(0)).toBe('soon');
    expect(deadlineLevel(3)).toBe('soon');
    expect(deadlineLevel(4)).toBe('ok');
  });

  it('muestra la fecha límite sin correrla un día por la zona horaria', () => {
    expect(formatDueDate('2026-11-23')).toContain('23');
    expect(formatDueDate('2026-11-23')).toContain('2026');
  });
});
