import fg from "fast-glob"

export default () => {
  fg.sync("**/src/main/consumers/**consumers.ts").map(async (file) => {
    ;(await import(`../../../../${file}`)).default()
  })
}
