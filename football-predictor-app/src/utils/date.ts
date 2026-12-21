import dayjs from 'dayjs';
import 'dayjs/locale/fr';

dayjs.locale('fr');

export function formatMatchDate(iso: string): string {
  return dayjs(iso).format('dddd D MMMM YYYY, HH:mm');
}

export function formatShortDate(iso: string): string {
  return dayjs(iso).format('DD/MM/YYYY');
}

export default dayjs;
