import config from '@payload-config'
import '@payloadcms/next/css'
import { handleServerFunctions, RootLayout } from '@payloadcms/next/layouts'
import type { ServerFunctionClient } from 'payload'
import { Inter } from 'next/font/google'
import type React from 'react'
import { importMap } from './admin/importMap.js'
import './custom.scss'

type Args = { children: React.ReactNode }

// The website's interface font, also used in the admin.
const inter = Inter({ subsets: ['latin'], display: 'swap' })
const fontStyle = `:root{--font-body:${inter.style.fontFamily},-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}`

const serverFunction: ServerFunctionClient = async function (args) {
  'use server'
  return handleServerFunctions({ ...args, config, importMap })
}

const Layout = ({ children }: Args) => (
  <RootLayout config={config} importMap={importMap} serverFunction={serverFunction}>
    <style href="kem-admin-font" precedence="default">
      {fontStyle}
    </style>
    {children}
  </RootLayout>
)

export default Layout
