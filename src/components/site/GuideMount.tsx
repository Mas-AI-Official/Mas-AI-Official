'use client'

import { useEffect } from 'react'

/**
 * Daena in the lower right corner, the same guide as on the product pages (public/look/daena-guide.js). She only says
 * what this block gives her: no service and no tracking. Her script is added once the page is ready.
 */
const GUIDE = {
  note: 'Prepared answers, not the live app.',
  look: 'light',
  places: [
    {
      at: '#main',
      tip: 'Services come first in the menu.',
      say: 'This page has more detail about MAS-AI. Services come first in the menu, then our six products. Each has its own page.',
    },
  ],
}

export function GuideMount() {
  useEffect(() => {
    if (document.getElementById('daena-guide-js')) return
    const s = document.createElement('script')
    s.id = 'daena-guide-js'
    s.src = '/look/daena-guide.js'
    document.body.append(s)
  }, [])
  return (
    <script
      type="application/json"
      id="daena-guide"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(GUIDE).replace(/</g, '\\u003c') }}
    />
  )
}
