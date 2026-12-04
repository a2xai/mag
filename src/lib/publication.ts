import { getCollection } from 'astro:content';
import { selectApprovedIssues } from './issue-model';

export async function publicIssues() {
  const entries = await getCollection('issues');
  return selectApprovedIssues(entries.map(entry => entry.data));
}
