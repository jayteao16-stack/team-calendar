import React from 'react';
import { CalendarEvent } from '../../types';
import { format, isSameDay } from 'date-fns';
import { getCategoryStyle, CATEGORY_LABELS } from '../../utils/categoryStyles';

interface Props {
  event: CalendarEvent;
  style?: React.CSSProperties;
}

function durationLabel(event: CalendarEvent): string {
  if (event.isAllDay) {
    return isSameDay(event.start, event.end)
      ? 'All Day'
      : `${format(event.start, 'MMM d')} – ${format(event.end, 'MMM d')}`;
  }
  return `${format(event.start, 'h:mm a')} – ${format(event.end, 'h:mm a')}`;
}

export default function EventBlock({ event, style }: Props) {
  const classes   = getCategoryStyle(event.category);
  const category  = CATEGORY_LABELS[event.category] ?? event.category;
  const duration  = durationLabel(event);
  const firstName = event.employeeName.split(' ')[0];

  if (event.isAllDay) {
    return (
      <div
        className={`${classes} rounded px-2 py-0.5 text-xs font-semibold border truncate cursor-pointer hover:opacity-90 transition-opacity`}
        style={style}
        title={`${event.employeeName} · ${category} · ${duration}`}
      >
        {firstName} · {category} · {duration}
      </div>
    );
  }

  return (
    <div
      className={`${classes} rounded-md px-2 py-1 text-xs border cursor-pointer hover:opacity-90 transition-opacity overflow-hidden`}
      style={{ ...style, position: 'absolute', left: 4, right: 4 }}
      title={`${event.employeeName} · ${category} · ${duration}`}
    >
      <div className="font-semibold leading-tight truncate">{event.employeeName}</div>
      <div className="leading-tight truncate opacity-90">{category}</div>
      <div className="leading-tight opacity-75">{duration}</div>
    </div>
  );
}
