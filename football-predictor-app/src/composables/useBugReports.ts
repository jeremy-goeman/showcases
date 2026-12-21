import { ref } from 'vue';
import { api } from '@/boot/axios';
import { useResource } from '@/composables/useResource';
import type { BugReport } from '@/types/domain';

export function useBugReports() {
  const { items: reports, loading, error, fetchAll, create } =
    useResource<BugReport>('/bug_reports');
  const submitting = ref(false);

  async function load(): Promise<void> {
    await fetchAll();
  }

  // Le client n'envoie que la description : statut, note de résolution et
  // dates sont fixés côté backend (création) puis à la correction.
  async function submit(description: string): Promise<void> {
    submitting.value = true;
    try {
      const created = await create({ description });
      reports.value = [created, ...reports.value];
    } finally {
      submitting.value = false;
    }
  }

  async function remove(id: number): Promise<void> {
    await api.delete(`/bug_reports/${id}`);
    reports.value = reports.value.filter((report) => report.id !== id);
  }

  return { reports, loading, error, submitting, load, submit, remove };
}
