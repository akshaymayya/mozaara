import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor, isAnyStaff, isPublicReadOpen } from './access'

export const InfraAlerts: CollectionConfig = {
  slug: 'infra-alerts',
  admin: {
    useAsTitle: 'title',
    description: 'PM Gati Shakti corridor updates, cabinet clearances, and NHAI approvals',
    defaultColumns: ['title', 'cabinet_status', 'alert_type', 'corridor_name'],
    group: 'Research & Data',
  },
  access: {
    read: isPublicReadOpen,
    create: isAnyStaff,
    update: isAnyStaff,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'description',
      type: 'textarea',
      required: true,
      admin: { description: 'Summary of the infrastructure development/clearance' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'alert_type',
          type: 'select',
          options: [
            { label: '🛣️ Road Corridor', value: 'Road Corridor' },
            { label: '🚂 Railway', value: 'Railway' },
            { label: '✈️ Airport', value: 'Airport' },
            { label: '⚡ Power', value: 'Power' },
            { label: '🌊 Port', value: 'Port' },
            { label: '🏙️ Smart City', value: 'Smart City' },
            { label: '🏗️ Industrial Cluster', value: 'Industrial Cluster' },
          ],
        },
        {
          name: 'cabinet_status',
          type: 'select',
          defaultValue: 'Proposed',
          required: true,
          options: [
            { label: '✅ Cabinet Cleared', value: 'Cleared' },
            { label: '📋 Proposed', value: 'Proposed' },
            { label: '🔍 Under Review', value: 'Under Review' },
            { label: '🚀 Under Construction', value: 'Under Construction' },
            { label: '🎉 Completed', value: 'Completed' },
          ],
        },
      ],
    },
    {
      name: 'corridor_name',
      type: 'text',
      admin: { description: 'Name of the infrastructure corridor (e.g. Delhi-Mumbai Expressway)' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'total_length_km',
          type: 'number',
          admin: { description: 'Total corridor length in km' },
        },
        {
          name: 'investment_crore',
          type: 'number',
          admin: { description: 'Total investment in ₹ Crore' },
        },
        {
          name: 'expected_completion',
          type: 'date',
          admin: { description: 'Expected project completion date' },
        },
      ],
    },
    {
      name: 'states_covered',
      type: 'array',
      admin: { description: 'States this corridor passes through' },
      fields: [{ name: 'state', type: 'text' }],
    },
    {
      name: 'coordinates',
      type: 'text',
      admin: { description: 'GeoJSON LineString or center point coordinates' },
    },
    {
      name: 'real_estate_impact',
      type: 'textarea',
      admin: { description: 'Editorial note on how this impacts real estate in the region' },
    },
    {
      name: 'source_url',
      type: 'text',
      admin: { description: 'Official press release or PIB source URL' },
    },
    {
      name: 'cover_image',
      type: 'relationship',
      relationTo: 'media',
    },
  ],
  hooks: {
    beforeValidate: [
      ({ data }: any) => {
        if (data?.title && !data?.slug) {
          data.slug = data.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
        }
        return data
      },
    ],
  },
}
