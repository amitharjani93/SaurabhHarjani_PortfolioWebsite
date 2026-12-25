import { getCollection } from 'astro:content';

export async function practiceAreas() {
  const areas = await getCollection('practice-areas', ({ data }) => !data.guideFor);
  return areas.sort((a, b) => a.data.order - b.data.order);
}

export async function guidesFor(id: string) {
  const guides = await getCollection('practice-areas', ({ data }) => data.guideFor === id);
  return guides.sort((a, b) => a.data.order - b.data.order);
}
