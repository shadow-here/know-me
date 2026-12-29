import { getCollection } from 'astro:content';

const inOrder = <T extends { data: { order: number } }>(list: T[]) => list.sort((a, b) => a.data.order - b.data.order);

export const projects = inOrder(await getCollection('work'));
export const labs = inOrder(await getCollection('labs'));
export const poems = inOrder(await getCollection('poems'));
export const brews = inOrder(await getCollection('brews', (brew) => !brew.data.draft));
