import type { CollectionConfig } from 'payload'
import { publicContent } from '../access'
import { checkUniqueSlug } from '../lib/modelIntegrity'
import { slug } from './fields'

// A piece of equipment a room can have, such as a piano or music stands.
    { name: 'rooms', type: 'join', collection: 'clinics', on: 'equipment' },
export const Equipment: CollectionConfig = {
  slug: 'equipment',
  labels: { singular: 'Equipment', plural: 'Equipment' },
  admin: { useAsTitle: 'name' },
  access: publicContent,
  hooks: { beforeChange: [checkUniqueSlug] },
  fields: [
    { name: 'name', type: 'text', required: true },
    slug,
    { name: 'description', type: 'textarea' },
  ],
}