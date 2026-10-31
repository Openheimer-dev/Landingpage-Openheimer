'use client';

import React, { useState, useRef, useEffect, useId } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import s from './date-picker.module.css';

export interface DatePickerProps {
  name?: string;
  label?: string;
  defaultValue?: string; // YYYY-MM-DD
  value?: string;        // YYYY-MM-DD
  onChange?: (date: string) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  id?: string;
  className?: string;
  'aria-label'?: string;
  minDate?: string;      // YYYY-MM-DD
  maxDate?: string;      // YYYY-MM-DD
}

function parseIso(iso?: string | null): { year: number; month: number; day: number } | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  return { year: y, month: m - 1, day: d };
}

function formatIso(year: number, month: number, day: number): string {
  const mm = String(month + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

function formatDisplay(iso?: string | null): string {
  const p = parseIso(iso);
  if (!p) return '';
  const dd = String(p.day).padStart(2, '0');
  const mm = String(p.month + 1).padStart(2, '0');
  return `${dd}/${mm}/${p.year}`;
}

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

const WEEK_DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export function DatePicker({
  name,
  label,
  defaultValue = '',
  value: controlledValue,
  onChange,
  placeholder = 'Selecione uma data',
  disabled = false,
  required = false,
  id,
  className = '',
  'aria-label': ariaLabel,
  minDate,
  maxDate,
}: DatePickerProps) {
  const generatedId = useId();
  const inputId = id || generatedId;

  const isControlled = controlledValue !== undefined;
  const [internalValue, setInternalValue] = useState<string>(defaultValue);
  const currentIso = isControlled ? controlledValue : internalValue;

  const [isOpen, setIsOpen] = useState(false);

  // Initialize view month/year based on value or today
  const initialDate = parseIso(currentIso) || {
    year: new Date().getFullYear(),
    month: new Date().getMonth(),
    day: new Date().getDate(),
  };

  const [viewYear, setViewYear] = useState<number>(initialDate.year);
  const [viewMonth, setViewMonth] = useState<number>(initialDate.month);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Today reference
  const today = new Date();
  const todayYear = today.getFullYear();
  const todayMonth = today.getMonth();
  const todayDay = today.getDate();

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleSelectDay = (day: number) => {
    const iso = formatIso(viewYear, viewMonth, day);
    if (!isControlled) {
      setInternalValue(iso);
    }
    if (onChange) {
      onChange(iso);
    }
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isControlled) {
      setInternalValue('');
    }
    if (onChange) {
      onChange('');
    }
  };

  const handleSetToday = () => {
    setViewYear(todayYear);
    setViewMonth(todayMonth);
    handleSelectDay(todayDay);
  };

  const prevMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(prev => prev - 1);
    } else {
      setViewMonth(prev => prev - 1);
    }
  };

  const nextMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(prev => prev + 1);
    } else {
      setViewMonth(prev => prev + 1);
    }
  };

  // Days matrix calculation
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();

  // Calendar cells
  const selectedParsed = parseIso(currentIso);

  return (
    <div className={`${s.wrapper} ${className}`} ref={wrapperRef}>
      {label && <label className={s.fieldLabel} htmlFor={inputId}>{label}</label>}
      {name && (
        <input
          type="hidden"
          name={name}
          value={currentIso}
          required={required}
        />
      )}

      <button
        ref={triggerRef}
        id={inputId}
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!disabled) {
            setIsOpen(prev => !prev);
            if (selectedParsed) {
              setViewYear(selectedParsed.year);
              setViewMonth(selectedParsed.month);
            }
          }
        }}
        className={`${s.trigger} ${isOpen ? s.triggerOpen : ''}`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
      >
        <div className={s.triggerContent}>
          <Calendar size={17} strokeWidth={2.2} className={s.calendarIcon} aria-hidden="true" />
          <span className={`${s.valueText} ${!currentIso ? s.placeholder : ''}`}>
            {currentIso ? formatDisplay(currentIso) : placeholder}
          </span>
        </div>

        {currentIso && !disabled && (
          <span
            role="button"
            tabIndex={0}
            className={s.clearButton}
            onClick={handleClear}
            onKeyDown={e => { if (e.key === 'Enter') handleClear(e as unknown as React.MouseEvent); }}
            aria-label="Limpar data"
          >
            <X size={15} strokeWidth={2.2} />
          </span>
        )}
      </button>

      {isOpen && (
        <div className={s.popover} role="dialog" aria-modal="true">
          <div className={s.header}>
            <span className={s.monthLabel}>
              {MONTH_NAMES[viewMonth]} {viewYear}
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className={s.navButton}
                onClick={prevMonth}
                aria-label="Mês anterior"
              >
                <ChevronLeft size={16} strokeWidth={2.4} />
              </button>
              <button
                type="button"
                className={s.navButton}
                onClick={nextMonth}
                aria-label="Próximo mês"
              >
                <ChevronRight size={16} strokeWidth={2.4} />
              </button>
            </div>
          </div>

          <div className={s.daysHeader}>
            {WEEK_DAYS.map(day => (
              <div key={day} className={s.dayOfWeek}>
                {day}
              </div>
            ))}
          </div>

          <div className={s.daysGrid}>
            {/* Empty slots for starting weekday */}
            {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
              <div key={`empty-${idx}`} style={{ height: 36 }} />
            ))}

            {/* Month days */}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const cellIso = formatIso(viewYear, viewMonth, day);
              const isSelected = selectedParsed
                ? selectedParsed.year === viewYear &&
                  selectedParsed.month === viewMonth &&
                  selectedParsed.day === day
                : false;
              const isToday = viewYear === todayYear && viewMonth === todayMonth && day === todayDay;

              const isBeforeMin = minDate ? cellIso < minDate : false;
              const isAfterMax = maxDate ? cellIso > maxDate : false;
              const isDisabled = isBeforeMin || isAfterMax;

              return (
                <button
                  key={day}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => handleSelectDay(day)}
                  className={`
                    ${s.dayCell}
                    ${isSelected ? s.dayCellSelected : ''}
                    ${isToday ? s.dayCellToday : ''}
                    ${isDisabled ? s.dayCellDisabled : ''}
                  `}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className={s.footerActions}>
            <button type="button" className={s.actionBtn} onClick={handleSetToday}>
              Hoje
            </button>
            {currentIso && (
              <button
                type="button"
                className={s.actionBtn}
                onClick={() => {
                  if (!isControlled) setInternalValue('');
                  if (onChange) onChange('');
                  setIsOpen(false);
                }}
              >
                Limpar
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
