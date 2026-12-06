import { Field } from 'payload'

export const categoriesFields: Field[] = [
  {
    name: 'title',
    type: 'text',
    required: true,
  },
  {
    name: 'slug',
    type: 'slug',
    useAsSlug: 'title',
  },
]
