declare module '@11ty/eleventy' {
  export interface TemplateExtension {
    key: string
    compile?(): unknown
  }

  export interface CollectionItem {
    inputPath: string
    url: string
    date: Date
    data: Record<string, unknown>
  }

  export interface CollectionApi {
    getAll(): CollectionItem[]
  }

  export interface UserConfig {
    htmlTransformer: {
      setPosthtmlProcessOptions(options: Record<string, unknown>): void
    }
    addCollection(
      name: string,
      callback: (collectionApi: CollectionApi) => unknown
    ): void
    addPassthroughCopy(path: string | Record<string, string>): void
    addWatchTarget(path: string): void
    addTemplateFormats(formats: string): void
    addGlobalData(name: string, data: () => unknown): void
    addPreprocessor(
      name: string,
      extensions: string,
      callback: (data: never, content: string) => unknown
    ): void
    addExtension(extension: string, options: TemplateExtension): void
    addDataExtension(
      extension: string,
      parser: (contents: string) => unknown
    ): void
    addPlugin(plugin: unknown, options?: unknown): void
    on(event: 'eleventy.before', callback: () => void | Promise<void>): void
    on(
      event: 'eleventy.after',
      callback: (payload: {
        results: BuildResult[]
        outputMode: string
      }) => void
    ): void
    amendLibrary(name: string, callback: (library: never) => void): void
  }

  export interface BuildResult {
    url: string
    inputPath: string
    outputPath: string
    content: string
  }

  export default class Eleventy {
    constructor(
      input?: string,
      output?: string,
      options?: { configPath?: string }
    )
    toJSON(): Promise<BuildResult[]>
    write(): Promise<unknown>
  }
}
