import fg from "fast-glob"

export default () => {
  const files = fg.sync("**/*consumers.{ts,js}", {
    cwd: `${__dirname}/../../consumers`,
    absolute: true,
  })
  files.map(async (file) => {
    ;(await import(file)).default()
  })
}
