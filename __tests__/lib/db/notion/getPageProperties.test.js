/**
 * @jest-environment node
 */

import getPageProperties, { adjustPageProperties } from '@/lib/db/notion/getPageProperties'
import { getTextContent } from 'notion-utils'

jest.mock('notion-utils', () => ({
  getDateValue: jest.fn(),
  getTextContent: jest.fn()
}))

jest.mock('@/lib/db/notion/getNotionAPI', () => ({
  __esModule: true,
  default: {
    getUsers: jest.fn()
  }
}))

describe('adjustPageProperties', () => {
  it('uses category mapping for pages only when the page category is mapped', () => {
    const NOTION_CONFIG = {
      POST_URL_PREFIX: '%category%/%year%/%month%/%day%',
      POST_URL_PREFIX_MAPPING_CATEGORY: {
        Guide: 'manual'
      },
      PSEUDO_STATIC: false
    }

    const mappedPage = {
      id: 'page-id',
      type: 'Page',
      slug: 'a-manual',
      category: 'Guide'
    }
    const plainPage = {
      id: 'plain-id',
      type: 'Page',
      slug: 'a-book',
      category: 'Book'
    }

    adjustPageProperties(mappedPage, NOTION_CONFIG)
    adjustPageProperties(plainPage, NOTION_CONFIG)

    expect(mappedPage.slug).toBe('manual/a-manual')
    expect(mappedPage.href).toBe('/manual/a-manual')
    expect(plainPage.slug).toBe('a-book')
    expect(plainPage.href).toBe('/a-book')
  })
})


describe('Jianyan Personal BLOG publication safety', () => {
  beforeEach(() => {
    getTextContent.mockImplementation(value =>
      (value || []).map(item => item[0]).join('')
    )
  })

  it.each([['Published', 'Published'], ['Invisible', 'Draft'], ['Draft', 'Draft']])(
    'maps Notion status %s to %s before building the public catalog',
    async (status, expected) => {
      const schema = {
        t: { name: 'title', type: 'title' },
        s: { name: 'status', type: 'select' },
        p: { name: 'type', type: 'select' }
      }
      const value = {
        properties: { t: [['Example']], s: [[status]], p: [['Post']] },
        created_time: 1700000000000,
        last_edited_time: 1700000000000
      }
      const result = await getPageProperties('example', value, schema, null, [])
      expect(result.status).toBe(expected)
    }
  )
})
