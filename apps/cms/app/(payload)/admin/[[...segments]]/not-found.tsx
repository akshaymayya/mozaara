import { NotFoundPage } from '@payloadcms/next/views'
import { importMap } from '../../admin/importMap.js'
import config from '@payload-config'

type Args = {
  params: Promise<{ segments: string[] }>
  searchParams: Promise<{ [key: string]: string | string[] }>
}

const NotFound = ({ params, searchParams }: Args) => (
  <NotFoundPage
    config={config}
    params={params}
    searchParams={searchParams}
    importMap={importMap}
  />
)

export default NotFound
