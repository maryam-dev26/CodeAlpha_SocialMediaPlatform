import type { PostType } from '../types/post.ts'

export const postTypes: PostType[] = ['journey', 'help', 'showcase', 'resource']

export const postTypeLabels: Record<PostType, string> = {
  journey: 'Learning journey',
  help: 'Ask for help',
  showcase: 'Project showcase',
  resource: 'Knowledge & resources',
}

export const postTypeStyles: Record<PostType, string> = {
  journey: 'bg-teal-50 text-teal-800 ring-1 ring-teal-100',
  help: 'bg-amber-50 text-amber-800 ring-1 ring-amber-100',
  showcase: 'bg-indigo-50 text-indigo-800 ring-1 ring-indigo-100',
  resource: 'bg-stone-100 text-stone-700 ring-1 ring-stone-200',
}