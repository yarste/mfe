/**
 * Date Utility Helpers
 */

export function formatDate(dateString: string | number | Date, locale: string = 'uk-UA', options?: Intl.DateTimeFormatOptions): string {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'Invalid Date';

  const defaultOptions: Intl.DateTimeFormatOptions = options || {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  };

  return new Intl.DateTimeFormat(locale, defaultOptions).format(date);
}

export function formatDateTime(dateString: string | number | Date, locale: string = 'uk-UA'): string {
  return formatDate(dateString, locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRelativeTime(dateString: string | number | Date, locale: string = 'uk-UA'): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return locale === 'uk-UA' ? 'щойно' : 'just now';
  
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return locale === 'uk-UA' 
      ? `${diffInMinutes} хв. тому` 
      : `${diffInMinutes} min ago`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return locale === 'uk-UA' 
      ? `${diffInHours} год. тому` 
      : `${diffInHours} hours ago`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 30) {
    return locale === 'uk-UA' 
      ? `${diffInDays} дн. тому` 
      : `${diffInDays} days ago`;
  }

  return formatDate(date, locale);
}
