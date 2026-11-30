import { request } from './client';

export async function askConvergeAI(projectId, question) {
  return request('/ai/ask/', {
    method: 'POST',
    body: JSON.stringify({
      project_id: projectId,
      question,
    }),
  });
}

export async function reindexProjectDocuments(projectId) {
  return request(`/ai/projects/${projectId}/reindex/`, {
    method: 'POST',
    body: JSON.stringify({}),
  });
}
