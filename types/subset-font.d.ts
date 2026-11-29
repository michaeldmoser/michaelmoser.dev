declare module 'subset-font' {
  interface SubsetFontOptions {
    targetFormat?: 'sfnt' | 'woff' | 'woff2' | 'truetype'
    preserveNameIds?: number[]
  }

  const subsetFont: (
    font: Uint8Array,
    text: string,
    options?: SubsetFontOptions
  ) => Promise<Buffer>
  export default subsetFont
}
