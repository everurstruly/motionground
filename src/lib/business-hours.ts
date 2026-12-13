export interface DayHours {
  open: string; // "09:00"
  close: string; // "21:00"
}

export interface WeeklyHours {
  monday?: DayHours;
  tuesday?: DayHours;
  wednesday?: DayHours;
  thursday?: DayHours;
  friday?: DayHours;
  saturday?: DayHours;
  sunday?: DayHours;
}

export type BusinessStatus = 'open' | 'closes_soon' | 'closed';

const DAY_KEYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;

function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function formatTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
}

function getNextOpenTime(hours: WeeklyHours, now: Date): string | null {
  const currentDay = now.getDay();
  
  // Check remaining days this week
  for (let i = 1; i <= 7; i++) {
    const dayIndex = (currentDay + i) % 7;
    const dayKey = DAY_KEYS[dayIndex];
    const dayHours = hours[dayKey];
    
    if (dayHours) {
      if (i === 1) return `Tomorrow ${formatTime(dayHours.open)}`;
      return `${dayKey.charAt(0).toUpperCase() + dayKey.slice(1)} ${formatTime(dayHours.open)}`;
    }
  }
  
  return null;
}

export function getBusinessStatus(hours: WeeklyHours, now = new Date()) {
  const dayKey = DAY_KEYS[now.getDay()];
  const todayHours = hours[dayKey];
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  // Closed today
  if (!todayHours) {
    return {
      status: 'closed' as BusinessStatus,
      openTime: getNextOpenTime(hours, now),
    };
  }

  const openMinutes = timeToMinutes(todayHours.open);
  const closeMinutes = timeToMinutes(todayHours.close);

  // Before opening
  if (currentMinutes < openMinutes) {
    return {
      status: 'closed' as BusinessStatus,
      openTime: `Today ${formatTime(todayHours.open)}`,
    };
  }

  // After closing
  if (currentMinutes >= closeMinutes) {
    return {
      status: 'closed' as BusinessStatus,
      openTime: getNextOpenTime(hours, now),
    };
  }

  // Closes soon (within 30 minutes)
  if (closeMinutes - currentMinutes <= 30) {
    return {
      status: 'closes_soon' as BusinessStatus,
      closeTime: formatTime(todayHours.close),
    };
  }

  // Open
  return {
    status: 'open' as BusinessStatus,
    closeTime: formatTime(todayHours.close),
  };
}
